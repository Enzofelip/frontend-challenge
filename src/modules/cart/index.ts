/**
 * Bounded context: Cart (Carrinho).
 *
 * Owns cart lines (NFT + edition + quantity), availability limits, the coupon
 * code, the guest cart and its server-side merge on sign-in. Reacts to
 * `nft.updated` by refreshing the cart and announcing the change.
 *
 * Scaffold status: interface reserved; implemented in the cart slice.
 */
export {}
