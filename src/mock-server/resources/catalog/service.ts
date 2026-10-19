import type { z } from 'zod'
import type {
  CatalogSort,
  catalogListParamsSchema,
  nftDetailSchema,
  nftSummarySchema,
} from '@/contracts/catalog'
import type { NftUpdatedEventInput } from '@/contracts/events'
import { EthAmount, type EthDecimal } from '@/shared/kernel'
import type { MockState, NftRecord } from '../../db/state'

type ListParams = z.output<typeof catalogListParamsSchema>
type SummaryBody = z.input<typeof nftSummarySchema>
type DetailBody = z.input<typeof nftDetailSchema>

const HIGHLIGHTS_LIMIT = 6

function priceFrom(record: NftRecord): EthDecimal {
  return record.editions
    .map((edition) => edition.price as EthDecimal)
    .reduce((lowest, price) => EthAmount.min(lowest, price))
}

function totalAvailable(record: NftRecord): number {
  return record.editions.reduce((sum, edition) => sum + edition.available, 0)
}

export function toSummary(state: MockState, record: NftRecord): SummaryBody {
  const creator = state.creators[record.creatorId]
  if (!creator) throw new Error(`Fixture error: creator ${record.creatorId} not found`)
  return {
    id: record.id,
    name: record.name,
    image: record.image,
    creator,
    category: record.category,
    priceFrom: priceFrom(record),
    available: totalAvailable(record),
    version: record.version,
  }
}

export function toDetail(state: MockState, record: NftRecord): DetailBody {
  return {
    ...toSummary(state, record),
    description: record.description,
    gallery: record.gallery,
    editions: record.editions,
    tags: record.tags,
    mintedAt: record.mintedAt,
  }
}

const comparators: Record<CatalogSort, (a: NftRecord, b: NftRecord) => number> = {
  featured: (a, b) =>
    (a.featuredRank ?? Infinity) - (b.featuredRank ?? Infinity) ||
    b.mintedAt.localeCompare(a.mintedAt),
  newest: (a, b) => b.mintedAt.localeCompare(a.mintedAt),
  'price-asc': (a, b) => EthAmount.compare(priceFrom(a), priceFrom(b)),
  'price-desc': (a, b) => EthAmount.compare(priceFrom(b), priceFrom(a)),
  'name-asc': (a, b) => a.name.localeCompare(b.name, 'en'),
}

/** Search, combined filters, sort (stable by id) and pagination. */
export function listNfts(state: MockState, params: ListParams) {
  const q = params.q?.toLowerCase()
  const matches = Object.values(state.nfts).filter((record) => {
    if (q) {
      const creatorName = state.creators[record.creatorId]?.name.toLowerCase() ?? ''
      if (!record.name.toLowerCase().includes(q) && !creatorName.includes(q)) return false
    }
    if (params.category && !params.category.includes(record.category)) return false
    if (params.onlyAvailable && totalAvailable(record) === 0) return false
    const price = priceFrom(record)
    if (params.priceMin && EthAmount.compare(price, params.priceMin) < 0) return false
    if (params.priceMax && EthAmount.compare(price, params.priceMax) > 0) return false
    return true
  })

  matches.sort((a, b) => comparators[params.sort](a, b) || a.id.localeCompare(b.id))

  const totalItems = matches.length
  const start = (params.page - 1) * params.pageSize
  return {
    items: matches.slice(start, start + params.pageSize).map((record) => toSummary(state, record)),
    page: params.page,
    pageSize: params.pageSize,
    totalItems,
    totalPages: Math.ceil(totalItems / params.pageSize),
  }
}

export function listHighlights(state: MockState) {
  return Object.values(state.nfts)
    .filter((record) => record.featuredRank !== null)
    .sort((a, b) => comparators.featured(a, b))
    .slice(0, HIGHLIGHTS_LIMIT)
    .map((record) => toSummary(state, record))
}

export type EditionPatch = { id: string; price?: EthDecimal; available?: number }

/**
 * Simulates a back-office change (price / stock). Mutates the draft, bumps
 * the version and returns the payload for the matching nft.updated event.
 */
export function updateEditions(
  draft: MockState,
  nftId: string,
  patches: ReadonlyArray<EditionPatch>,
): { version: number; data: NftUpdatedEventInput['data'] } | null {
  const record = draft.nfts[nftId]
  if (!record) return null
  for (const patch of patches) {
    const edition = record.editions.find((candidate) => candidate.id === patch.id)
    if (!edition) continue
    if (patch.price !== undefined) edition.price = patch.price
    if (patch.available !== undefined)
      edition.available = Math.max(0, Math.min(patch.available, edition.supply))
  }
  record.version += 1
  return {
    version: record.version,
    data: {
      nftId: record.id,
      priceFrom: priceFrom(record),
      available: totalAvailable(record),
      editions: record.editions.map(({ id, price, available }) => ({ id, price, available })),
    },
  }
}
