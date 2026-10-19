/**
 * Bounded context: Pricing (Cotação).
 *
 * Owns the Quote returned by the API (subtotal, discount, network fee, total,
 * issues) and QuoteDiff: what changed between the accepted quote and a fresh
 * one, which forces the collector to confirm again.
 *
 * Scaffold status: interface reserved; implemented in the pricing slice.
 */
export {}
