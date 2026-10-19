import type { CatalogListResponse, NftDetail, NftSummary } from '@/contracts/catalog'
import type { NftUpdatedEvent } from '@/contracts/events'
import { defineEventHandler } from '@/shared/realtime'
import { catalogKeys } from './queries'

/** Applies the event only when it is newer than what the cache holds (REST may be ahead). */
function patchSummary<Item extends NftSummary>(item: Item, event: NftUpdatedEvent): Item {
  if (item.id !== event.data.nftId || item.version >= event.version) return item
  return {
    ...item,
    priceFrom: event.data.priceFrom,
    available: event.data.available,
    version: event.version,
  }
}

function patchDetail(detail: NftDetail, event: NftUpdatedEvent): NftDetail {
  if (detail.version >= event.version) return detail
  const editions = new Map(event.data.editions.map((edition) => [edition.id, edition]))
  return {
    ...patchSummary(detail, event),
    editions: detail.editions.map((edition) => {
      const update = editions.get(edition.id)
      return update ? { ...edition, price: update.price, available: update.available } : edition
    }),
  }
}

export const catalogRealtimeHandlers = [
  defineEventHandler('nft.updated', (event, { queryClient }) => {
    queryClient.setQueriesData<CatalogListResponse>({ queryKey: catalogKeys.lists() }, (page) =>
      page ? { ...page, items: page.items.map((item) => patchSummary(item, event)) } : page,
    )
    queryClient.setQueryData<Array<NftSummary>>(catalogKeys.highlights(), (items) =>
      items?.map((item) => patchSummary(item, event)),
    )
    queryClient.setQueryData<NftDetail>(catalogKeys.detail(event.data.nftId), (detail) =>
      detail ? patchDetail(detail, event) : detail,
    )
  }),
]
