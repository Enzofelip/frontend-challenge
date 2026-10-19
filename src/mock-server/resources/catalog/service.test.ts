import { describe, expect, it } from 'vitest'
import { catalogListParamsSchema } from '@/contracts/catalog'
import { EthAmount, type EthDecimal } from '@/shared/kernel'
import { NFT_COUNT } from '../../fixtures/catalog'
import { buildInitialState } from '../../fixtures'
import { getScenario } from '../../scenarios/scenarios'
import { listHighlights, listNfts, updateEditions } from './service'

const state = () => buildInitialState(getScenario('default'))
const params = (input: Record<string, unknown> = {}) =>
  catalogListParamsSchema.parse({ sort: 'featured', page: 1, pageSize: 12, ...input })

describe('catalog fixtures', () => {
  it('are deterministic for a seed', () => {
    expect(state()).toEqual(state())
  })

  it('cover every category, sold-out items and multiple pages', () => {
    const page = listNfts(state(), params({ pageSize: 48 }))
    expect(page.totalItems).toBe(NFT_COUNT)
    expect(page.totalPages).toBeGreaterThan(1)
    expect(listNfts(state(), params({ onlyAvailable: true })).totalItems).toBeLessThan(NFT_COUNT)
  })
})

describe('listNfts', () => {
  it('paginates without overlap', () => {
    const first = listNfts(state(), params({ page: 1 })).items.map((item) => item.id)
    const second = listNfts(state(), params({ page: 2 })).items.map((item) => item.id)
    expect(first).toHaveLength(12)
    expect(first.some((id) => second.includes(id))).toBe(false)
  })

  it('combines search and category filters', () => {
    const result = listNfts(state(), params({ q: 'galaxy', category: ['art'] }))
    expect(result.items.length).toBeGreaterThan(0)
    for (const item of result.items) {
      expect(item.category).toBe('art')
      expect(`${item.name} ${item.creator.name}`.toLowerCase()).toContain('galaxy')
    }
  })

  it('filters by price range and sorts by price', () => {
    const result = listNfts(
      state(),
      params({ priceMin: '1', priceMax: '3', sort: 'price-asc', pageSize: 48 }),
    )
    const prices = result.items.map((item) => item.priceFrom as EthDecimal)
    for (const price of prices) {
      expect(EthAmount.compare(price, EthAmount.parse('1'))).toBeGreaterThanOrEqual(0)
      expect(EthAmount.compare(price, EthAmount.parse('3'))).toBeLessThanOrEqual(0)
    }
    const sorted = [...prices].sort(EthAmount.compare)
    expect(prices).toEqual(sorted)
  })

  it('returns an empty page when nothing matches', () => {
    expect(listNfts(state(), params({ q: 'does-not-exist' }))).toMatchObject({
      items: [],
      totalItems: 0,
      totalPages: 0,
    })
  })
})

describe('listHighlights', () => {
  it('returns featured NFTs in rank order', () => {
    expect(listHighlights(state()).map((item) => item.id)).toEqual([
      'nft-001',
      'nft-002',
      'nft-003',
      'nft-004',
      'nft-005',
      'nft-006',
    ])
  })
})

describe('updateEditions', () => {
  it('changes price/stock, bumps the version and describes the event', () => {
    const draft = state()
    const versionBefore = draft.nfts['nft-001']!.version
    const update = updateEditions(draft, 'nft-001', [
      { id: 'nft-001-standard', price: '0.01' as EthDecimal, available: 0 },
    ])
    expect(update?.version).toBe(versionBefore + 1)
    expect(update?.data.priceFrom).toBe('0.01')
    expect(
      update?.data.editions.find((edition) => edition.id === 'nft-001-standard')?.available,
    ).toBe(0)
  })

  it('returns null for an unknown NFT', () => {
    expect(updateEditions(state(), 'nope', [])).toBeNull()
  })
})
