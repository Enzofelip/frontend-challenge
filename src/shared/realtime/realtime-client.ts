import type { QueryClient } from '@tanstack/react-query'
import type { Socket } from 'socket.io-client'
import {
  REALTIME_PATH,
  realtimeEventSchema,
  type RealtimeEvent,
  type RealtimeEventOf,
  type RealtimeEventType,
} from '@/contracts/events'
import { createEventLedger } from './event-ledger'

export type RealtimeStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting'

export type RealtimeIdentity = { userId: string | null; token: string | null }

type HandlerContext = { queryClient: QueryClient }

export type RealtimeHandler = {
  type: RealtimeEventType
  handle: (event: RealtimeEvent, context: HandlerContext) => void
}

/** How a bounded context declares its reaction to an event type. */
export function defineEventHandler<Type extends RealtimeEventType>(
  type: Type,
  handle: (event: RealtimeEventOf<Type>, context: HandlerContext) => void,
): RealtimeHandler {
  return { type, handle: handle as RealtimeHandler['handle'] }
}

/** Queries tagged with this meta are refetched after a reconnection. */
export const realtimeQueryMeta = { realtime: true } as const

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { realtime?: boolean }
  }
}

type Options = {
  /** Socket.IO server origin; empty string = same origin. */
  url: string
  queryClient: QueryClient
  handlers: ReadonlyArray<RealtimeHandler>
  onDrop?: (reason: 'invalid' | 'foreign-scope' | 'duplicate' | 'stale', payload: unknown) => void
}

/**
 * Owns the Socket.IO connection for the current session.
 *
 * Interface: connect(identity) / disconnect() / status. Behind it:
 * envelope validation, session isolation, de-duplication, version ordering,
 * fan-out to context handlers, and REST reconciliation after a reconnect.
 */
export function createRealtimeClient({ url, queryClient, handlers, onDrop }: Options) {
  const ledger = createEventLedger()
  const statusListeners = new Set<() => void>()
  let status: RealtimeStatus = 'idle'
  let socket: Socket | null = null
  let identity: RealtimeIdentity | null = null
  // Incremented on every connect/disconnect so late async work from an old session is ignored.
  let epoch = 0

  const handlersByType = new Map<RealtimeEventType, Array<RealtimeHandler>>()
  for (const handler of handlers) {
    handlersByType.set(handler.type, [...(handlersByType.get(handler.type) ?? []), handler])
  }

  function setStatus(next: RealtimeStatus) {
    if (next === status) return
    status = next
    statusListeners.forEach((listener) => listener())
  }

  function dispatch(payload: unknown) {
    const parsed = realtimeEventSchema.safeParse(payload)
    if (!parsed.success) return onDrop?.('invalid', payload)
    const event = parsed.data

    if (event.scope.kind === 'user' && event.scope.userId !== identity?.userId) {
      return onDrop?.('foreign-scope', event)
    }
    const verdict = ledger.check(event)
    if (verdict !== 'accept') return onDrop?.(verdict, event)

    for (const handler of handlersByType.get(event.type) ?? []) {
      try {
        handler.handle(event, { queryClient })
      } catch (error) {
        console.error(`[realtime] handler for ${event.type} failed`, error)
      }
    }
  }

  /** After a reconnect, events may have been missed: the REST API is the source of truth. */
  function reconcile() {
    void queryClient.invalidateQueries({ predicate: (query) => query.meta?.realtime === true })
  }

  function teardown() {
    epoch += 1
    socket?.removeAllListeners()
    socket?.io.removeAllListeners()
    socket?.disconnect()
    socket = null
    ledger.reset()
  }

  async function open(currentEpoch: number, next: RealtimeIdentity) {
    // Imported lazily: engine.io captures `globalThis.WebSocket` at module
    // evaluation, so it must load after MSW patches it (and it stays off the
    // critical rendering path).
    const { io } = await import('socket.io-client')
    if (currentEpoch !== epoch) return

    const nextSocket = io(url, {
      path: REALTIME_PATH,
      transports: ['websocket'], // MSW intercepts WebSocket only (no long-polling).
      auth: { token: next.token },
      reconnectionDelay: 500,
      reconnectionDelayMax: 5_000,
    })
    let hasConnected = false

    nextSocket.on('connect', () => {
      setStatus('connected')
      if (hasConnected) reconcile()
      hasConnected = true
    })
    nextSocket.on('disconnect', (reason) => {
      setStatus(reason === 'io client disconnect' ? 'idle' : 'reconnecting')
    })
    nextSocket.io.on('reconnect_attempt', () => setStatus('reconnecting'))
    for (const type of handlersByType.keys()) {
      nextSocket.on(type, dispatch)
    }
    socket = nextSocket
  }

  return {
    connect(next: RealtimeIdentity) {
      if (socket && identity?.userId === next.userId && identity.token === next.token) return
      teardown()
      identity = next
      setStatus('connecting')
      void open(epoch, next)
    },

    disconnect() {
      teardown()
      identity = null
      setStatus('idle')
    },

    getStatus: () => status,

    subscribe(listener: () => void) {
      statusListeners.add(listener)
      return () => statusListeners.delete(listener)
    },
  }
}

export type RealtimeClient = ReturnType<typeof createRealtimeClient>
