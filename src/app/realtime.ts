import type { QueryClient } from '@tanstack/react-query'
import { catalogRealtimeHandlers } from '@/modules/catalog'
import { createRealtimeClient } from '@/shared/realtime'
import { env } from './env'

/** Each bounded context contributes its own event reactions. */
export function createAppRealtimeClient(queryClient: QueryClient) {
  return createRealtimeClient({
    url: env.realtimeUrl,
    queryClient,
    handlers: [...catalogRealtimeHandlers],
    onDrop: import.meta.env.DEV
      ? (reason, payload) => console.debug(`[realtime] dropped (${reason})`, payload)
      : undefined,
  })
}
