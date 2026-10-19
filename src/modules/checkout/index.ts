/**
 * Bounded context: Checkout & Orders (Pagamento e pedidos).
 *
 * Owns the CheckoutDraft, the checkout state machine, idempotent order
 * submission, pending/confirmed/rejected recovery and the Receipt snapshot.
 * Reacts to `order.updated`.
 *
 * Scaffold status: interface reserved; implemented in the checkout slice.
 */
export {}
