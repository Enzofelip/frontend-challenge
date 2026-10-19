import { z } from 'zod'
import { CreatorId, EditionId, NftId, ethDecimalSchema } from '@/shared/kernel'
import { imageRefSchema, pageOf } from './http'

export const NFT_CATEGORIES = [
  'art',
  'collectibles',
  'music',
  'photography',
  'video',
  'utility',
  'sport',
  'virtual-worlds',
] as const
export const nftCategorySchema = z.enum(NFT_CATEGORIES)
export type NftCategory = z.infer<typeof nftCategorySchema>

export const CATALOG_SORTS = ['featured', 'newest', 'price-asc', 'price-desc', 'name-asc'] as const
export const catalogSortSchema = z.enum(CATALOG_SORTS)
export type CatalogSort = z.infer<typeof catalogSortSchema>

export const CATALOG_MAX_PAGE_SIZE = 48

export const creatorSchema = z.object({
  id: CreatorId,
  name: z.string(),
  avatar: imageRefSchema,
})

export const editionSchema = z.object({
  id: EditionId,
  name: z.string(),
  price: ethDecimalSchema,
  supply: z.number().int().min(1),
  available: z.number().int().min(0),
  maxPerOrder: z.number().int().min(1),
})
export type Edition = z.infer<typeof editionSchema>

/** List item. `version` increases on every price/availability change (see nft.updated). */
export const nftSummarySchema = z.object({
  id: NftId,
  name: z.string(),
  image: imageRefSchema,
  creator: creatorSchema,
  category: nftCategorySchema,
  priceFrom: ethDecimalSchema,
  available: z.number().int().min(0),
  version: z.number().int().min(0),
})
export type NftSummary = z.infer<typeof nftSummarySchema>

export const nftDetailSchema = nftSummarySchema.extend({
  description: z.string(),
  gallery: z.array(imageRefSchema).min(1),
  editions: z.array(editionSchema).min(1),
  tags: z.array(z.string()),
  mintedAt: z.iso.datetime(),
})
export type NftDetail = z.infer<typeof nftDetailSchema>

/**
 * GET /nfts query. Arrays are sent as repeated keys (`category=art&category=music`).
 * Prices are ETH decimal strings.
 */
export const catalogListParamsSchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.array(nftCategorySchema).optional(),
  onlyAvailable: z.boolean().optional(),
  priceMin: ethDecimalSchema.optional(),
  priceMax: ethDecimalSchema.optional(),
  sort: catalogSortSchema,
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1).max(CATALOG_MAX_PAGE_SIZE),
})
export type CatalogListParams = z.input<typeof catalogListParamsSchema>

export const catalogListResponseSchema = pageOf(nftSummarySchema)
export type CatalogListResponse = z.infer<typeof catalogListResponseSchema>

export const nftHighlightsResponseSchema = z.object({ items: z.array(nftSummarySchema) })

export const nftDetailResponseSchema = z.object({ nft: nftDetailSchema })
