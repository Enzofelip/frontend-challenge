/**
 * Decides whether an incoming realtime event should be applied.
 *
 * - duplicate: the event id was already seen (redelivery, replay).
 * - stale: the resource already reached this version or a newer one through
 *   another event (out-of-order delivery).
 *
 * Handlers must still compare against the version held in the cache, because
 * a REST response may have delivered a newer version than any event.
 */
export type LedgerVerdict = 'accept' | 'duplicate' | 'stale'

type LedgerEvent = {
  id: string
  resource: { type: string; id: string }
  version: number
}

export function createEventLedger({ capacity = 500 }: { capacity?: number } = {}) {
  const seenIds = new Set<string>()
  const versions = new Map<string, number>()

  function remember(id: string) {
    seenIds.add(id)
    if (seenIds.size > capacity) {
      // Sets iterate in insertion order: drop the oldest id.
      const oldest = seenIds.values().next().value
      if (oldest !== undefined) seenIds.delete(oldest)
    }
  }

  return {
    check(event: LedgerEvent): LedgerVerdict {
      if (seenIds.has(event.id)) return 'duplicate'
      remember(event.id)

      const key = `${event.resource.type}:${event.resource.id}`
      const known = versions.get(key)
      if (known !== undefined && event.version <= known) return 'stale'
      versions.set(key, event.version)
      return 'accept'
    },

    /** Forget everything (new session: events from the previous one are irrelevant). */
    reset() {
      seenIds.clear()
      versions.clear()
    },
  }
}

export type EventLedger = ReturnType<typeof createEventLedger>
