import { useEffect, type ReactNode } from 'react'
import type { RealtimeClient, RealtimeIdentity } from './realtime-client'
import { RealtimeContext } from './realtime-context'

/**
 * Keeps the socket aligned with the session: reconnects with new credentials
 * when the user changes, and releases every listener on unmount.
 */
export function RealtimeProvider({
  client,
  identity,
  children,
}: {
  client: RealtimeClient
  identity: RealtimeIdentity
  children: ReactNode
}) {
  const { userId, token } = identity

  useEffect(() => {
    client.connect({ userId, token })
  }, [client, userId, token])

  useEffect(() => () => client.disconnect(), [client])

  return <RealtimeContext.Provider value={client}>{children}</RealtimeContext.Provider>
}
