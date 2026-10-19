import {
  catalogListParamsSchema,
  catalogListResponseSchema,
  nftDetailResponseSchema,
  nftHighlightsResponseSchema,
} from '@/contracts/catalog'
import { apiPaths } from '@/contracts/http'
import type { MockRuntime } from '../../runtime'
import { apiError, contractJson, toFieldErrors } from '../../network/responses'
import { listHighlights, listNfts, toDetail } from './service'

/** Reads GET /nfts query params the way the contract documents them (repeated keys for arrays). */
function readListParams(url: URL) {
  const search = url.searchParams
  const number = (key: string, fallback: number) =>
    search.has(key) ? Number(search.get(key)) : fallback
  const categories = search.getAll('category')
  return catalogListParamsSchema.safeParse({
    q: search.get('q') ?? undefined,
    category: categories.length ? categories : undefined,
    onlyAvailable: search.get('onlyAvailable') === 'true' ? true : undefined,
    priceMin: search.get('priceMin') ?? undefined,
    priceMax: search.get('priceMax') ?? undefined,
    sort: search.get('sort') ?? 'featured',
    page: number('page', 1),
    pageSize: number('pageSize', 12),
  })
}

export function catalogHandlers({ db, route }: MockRuntime) {
  return [
    route('GET', apiPaths.nfts, ({ request }) => {
      const params = readListParams(new URL(request.url))
      if (!params.success) {
        return apiError(
          422,
          'VALIDATION_FAILED',
          'Invalid catalog query',
          toFieldErrors(params.error),
        )
      }
      return contractJson(
        catalogListResponseSchema,
        db.read((state) => listNfts(state, params.data)),
      )
    }),

    // Registered before '/nfts/:nftId' so "highlights" is not read as an id.
    route('GET', apiPaths.nftHighlights, () =>
      contractJson(nftHighlightsResponseSchema, { items: db.read(listHighlights) }),
    ),

    route<{ nftId: string }>('GET', apiPaths.nft, ({ params }) => {
      const detail = db.read((state) => {
        const record = state.nfts[params.nftId]
        return record ? toDetail(state, record) : null
      })
      if (!detail) return apiError(404, 'NOT_FOUND', `NFT ${params.nftId} not found`)
      return contractJson(nftDetailResponseSchema, { nft: detail })
    }),
  ]
}
