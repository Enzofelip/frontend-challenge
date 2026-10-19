import { apiPaths } from '@/contracts/http'
import { sessionResponseSchema } from '@/contracts/identity'
import type { MockState } from '../../db/state'
import type { MockRuntime } from '../../runtime'
import { apiError, contractJson } from '../../network/responses'

export function bearerToken(request: Request): string | null {
  const header = request.headers.get('Authorization')
  return header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null
}

/** Resolves a token to its live session; expired sessions are reported as such. */
export function findSession(state: MockState, token: string | null, now = Date.now()) {
  if (!token) return { status: 'missing' as const }
  const session = state.sessions[token]
  if (!session) return { status: 'missing' as const }
  if (Date.parse(session.expiresAt) <= now) return { status: 'expired' as const }
  const user = state.users[session.userId]
  return user ? { status: 'active' as const, session, user } : { status: 'missing' as const }
}

/** Scaffold: session lookup only. Sign-up, login and logout land with the identity slice. */
export function identityHandlers({ db, route }: MockRuntime) {
  return [
    route('GET', apiPaths.session, ({ request }) => {
      const result = db.read((state) => findSession(state, bearerToken(request)))
      if (result.status === 'expired')
        return apiError(401, 'SESSION_EXPIRED', 'Your session has expired')
      if (result.status === 'missing') return apiError(401, 'UNAUTHENTICATED', 'Not signed in')
      return contractJson(sessionResponseSchema, {
        session: { user: result.user, expiresAt: result.session.expiresAt },
      })
    }),
  ]
}
