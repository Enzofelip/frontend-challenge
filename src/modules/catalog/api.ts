import {
  catalogListResponseSchema,
  nftDetailResponseSchema,
  nftHighlightsResponseSchema,
  type CatalogListParams,
} from '@/contracts/catalog'
import { apiPaths, buildPath } from '@/contracts/http'
import { apiRequest } from '@/shared/http'

export function fetchCatalogPage(params: CatalogListParams, signal?: AbortSignal) {
  return apiRequest(catalogListResponseSchema, {
    method: 'GET',
    url: apiPaths.nfts,
    params,
    signal,
  })
}

export async function fetchHighlights(signal?: AbortSignal) {
  const { items } = await apiRequest(nftHighlightsResponseSchema, {
    method: 'GET',
    url: apiPaths.nftHighlights,
    signal,
  })
  return items
}

export async function fetchNftDetail(nftId: string, signal?: AbortSignal) {
  const { nft } = await apiRequest(nftDetailResponseSchema, {
    method: 'GET',
    url: buildPath(apiPaths.nft, { nftId }),
    signal,
  })
  return nft
}
