/**
 * Bearer token persistence. localStorage keeps the session across refreshes;
 * see ADR-0004 for why this is acceptable for the mocked API (a real backend
 * would use an httpOnly cookie).
 */
const STORAGE_KEY = 'nft.session-token'

export function readAccessToken(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function writeAccessToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(STORAGE_KEY, token)
    else window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage unavailable (private mode): the session lasts for this page only.
  }
}
