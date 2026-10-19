import { z } from 'zod'

/**
 * Branded identifiers shared by every context and by the mock server.
 * Branding prevents passing an EditionId where an NftId is expected.
 */
const id = <Brand extends string>() => z.string().min(1).brand<Brand>()

export const NftId = id<'NftId'>()
export type NftId = z.infer<typeof NftId>

export const EditionId = id<'EditionId'>()
export type EditionId = z.infer<typeof EditionId>

export const CreatorId = id<'CreatorId'>()
export type CreatorId = z.infer<typeof CreatorId>

export const UserId = id<'UserId'>()
export type UserId = z.infer<typeof UserId>

export const CartLineId = id<'CartLineId'>()
export type CartLineId = z.infer<typeof CartLineId>

export const QuoteId = id<'QuoteId'>()
export type QuoteId = z.infer<typeof QuoteId>

export const OrderId = id<'OrderId'>()
export type OrderId = z.infer<typeof OrderId>

export const WalletId = id<'WalletId'>()
export type WalletId = z.infer<typeof WalletId>
