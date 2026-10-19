import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import type { CatalogListParams } from '@/contracts/catalog'
import { realtimeQueryMeta } from '@/shared/realtime'
import { fetchCatalogPage, fetchHighlights, fetchNftDetail } from './api'

/**
 * Catalog data is public: keys are not scoped by user. Every key embeds the
 * exact params sent to the API, so a late response for old params can never
 * be shown for new ones (out-of-order safety), and the AbortSignal cancels it.
 */
export const catalogKeys = {
  all: ['catalog'] as const,
  lists: () => [...catalogKeys.all, 'list'] as const,
  list: (params: CatalogListParams) => [...catalogKeys.lists(), params] as const,
  highlights: () => [...catalogKeys.all, 'highlights'] as const,
  details: () => [...catalogKeys.all, 'detail'] as const,
  detail: (nftId: string) => [...catalogKeys.details(), nftId] as const,
}

export const catalogQueries = {
  list: (params: CatalogListParams) =>
    queryOptions({
      queryKey: catalogKeys.list(params),
      queryFn: ({ signal }) => fetchCatalogPage(params, signal),
      // Keep the previous page on screen while the next one loads (no grid collapse).
      placeholderData: keepPreviousData,
      meta: realtimeQueryMeta,
    }),

  highlights: () =>
    queryOptions({
      queryKey: catalogKeys.highlights(),
      queryFn: ({ signal }) => fetchHighlights(signal),
      meta: realtimeQueryMeta,
    }),

  detail: (nftId: string) =>
    queryOptions({
      queryKey: catalogKeys.detail(nftId),
      queryFn: ({ signal }) => fetchNftDetail(nftId, signal),
      meta: realtimeQueryMeta,
    }),
}
