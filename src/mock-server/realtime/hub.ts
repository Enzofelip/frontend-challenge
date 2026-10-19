import { toSocketIo } from '@mswjs/socket.io-binding'
import { ws } from 'msw'
import { REALTIME_PATH, type RealtimeEventInput } from '@/contracts/events'

/** Must match what the binding announces in its handshake (pingInterval 25s, pingTimeout 5s). */
const PING_INTERVAL_MS = 25_000
const EVENT_LOG_SIZE = 100

type Connection = {
  io: ReturnType<typeof toSocketIo>
  client: { send: (data: string) => void; close: (code?: number, reason?: string) => void }
  userId: string | null
}

/**
 * Simulated Socket.IO server, built on MSW's WebSocket interception and the
 * @mswjs/socket.io-binding (default namespace, text events only).
 *
 * Interface: publish(event) / replay(eventId) / dropAll(). Behind it:
 * per-user routing from the handshake auth token, heartbeat pings (the
 * binding does not send them), and a log of recent events for replays.
 */
export function createRealtimeHub({
  resolveUserId,
}: {
  resolveUserId: (token: string | null) => string | null
}) {
  // Any origin, exact path (MSW matches against the URL without its query string).
  const escapedPath = REALTIME_PATH.replace(/[.*+?^$()|[\]\\/{}]/g, '\\$&')
  const link = ws.link(new RegExp(`${escapedPath}$`))
  const connections = new Set<Connection>()
  const log: Array<RealtimeEventInput> = []

  const handler = link.addEventListener('connection', (connection) => {
    const entry: Connection = {
      io: toSocketIo(connection),
      client: connection.client,
      userId: null,
    }
    connections.add(entry)

    connection.client.addEventListener('message', (event) => {
      // Socket.IO CONNECT packet: "40" + optional JSON auth payload.
      if (typeof event.data !== 'string' || !event.data.startsWith('40')) return
      try {
        const auth =
          event.data.length > 2 ? (JSON.parse(event.data.slice(2)) as { token?: unknown }) : {}
        entry.userId = resolveUserId(typeof auth.token === 'string' ? auth.token : null)
      } catch {
        entry.userId = null
      }
    })

    const heartbeat = setInterval(() => connection.client.send('2'), PING_INTERVAL_MS)
    connection.client.addEventListener('close', () => {
      clearInterval(heartbeat)
      connections.delete(entry)
    })
  })

  function deliver(event: RealtimeEventInput) {
    for (const connection of connections) {
      if (event.scope.kind === 'public' || connection.userId === event.scope.userId) {
        connection.io.client.emit(event.type, event)
      }
    }
  }

  return {
    handler,

    publish(event: RealtimeEventInput) {
      log.push(event)
      if (log.length > EVENT_LOG_SIZE) log.shift()
      deliver(event)
    },

    /** Re-sends a past event as-is (duplicate or, if newer ones exist, stale). */
    replay(eventId: string): RealtimeEventInput | null {
      const event = log.find((candidate) => candidate.id === eventId)
      if (event) deliver(event)
      return event ?? null
    },

    recentEvents: (): ReadonlyArray<RealtimeEventInput> => [...log],

    /** Server-side close: socket.io-client sees a transport close and reconnects. */
    dropAll(): number {
      const count = connections.size
      for (const connection of connections) connection.client.close(1001, 'Simulated drop')
      return count
    },

    get connectionCount() {
      return connections.size
    },
  }
}

export type RealtimeHub = ReturnType<typeof createRealtimeHub>
