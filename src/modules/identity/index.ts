/**
 * Bounded context: Identity & Access (Conta e sessão).
 *
 * Owns sign-up, sign-in, sign-out, the current Session and its expiry, and
 * the SessionScope that isolates private cache entries per user.
 *
 * Scaffold status: session query + token storage. Sign-up/login/logout land
 * in the identity slice.
 */
export { identityKeys, sessionQueryOptions } from './queries'
export { readAccessToken, writeAccessToken } from './session-token'
export type { Session, SessionUser } from '@/contracts/identity'
