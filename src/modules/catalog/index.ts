/**
 * Bounded context: Catalog (Catálogo).
 *
 * Owns NFTs, editions, availability, highlights and the CatalogQuery that
 * lives in the URL. Reacts to `nft.updated` by patching every cached view of
 * the NFT (lists, highlights, detail).
 */
export {
  CATALOG_PAGE_SIZE,
  CATALOG_SEARCH_DEFAULTS,
  applyCatalogChange,
  catalogSearchSchema,
  goToPage,
  hasActiveFilters,
  toCatalogListParams,
  toggleCategory,
  type CatalogChange,
  type CatalogSearch,
} from './domain/catalog-query'
export { NftCard } from './nft-card/nft-card'
export { NftCardSkeleton } from './nft-card/nft-card.skeleton'
export { catalogKeys, catalogQueries } from './queries'
export { catalogRealtimeHandlers } from './realtime'
export {
  CATALOG_SORTS,
  NFT_CATEGORIES,
  type CatalogSort,
  type Edition,
  type NftCategory,
  type NftDetail,
  type NftSummary,
} from '@/contracts/catalog'
