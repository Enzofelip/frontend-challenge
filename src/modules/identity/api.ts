import { apiPaths } from '@/contracts/http'
import { sessionResponseSchema, type Session } from '@/contracts/identity'
import { apiRequest, isApiError } from '@/shared/http'

/** A visitor without a valid session is a normal state, not an error. */
export async function fetchSession(signal?: AbortSignal): Promise<Session | null> {
  try {
    const { session } = await apiRequest(sessionResponseSchema, {
      method: 'GET',
      url: apiPaths.session,
      signal,
    })
    return session
  } catch (error) {
    if (isApiError(error) && error.is('UNAUTHENTICATED', 'SESSION_EXPIRED')) return null
    throw error
  }
}
