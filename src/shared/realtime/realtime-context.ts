import { createContext, useContext, useSyncExternalStore } from 'react'
import type { RealtimeClient } from './realtime-client'

export const RealtimeContext = createContext<RealtimeClient | null>(null)

export function useRealtimeStatus() {
  const client = useContext(RealtimeContext)
  if (!client) throw new Error('useRealtimeStatus must be used inside <RealtimeProvider>')
  return useSyncExternalStore(client.subscribe, client.getStatus)
}
