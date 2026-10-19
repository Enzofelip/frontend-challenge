import { describe, expect, it } from 'vitest'
import { createEventLedger } from './event-ledger'

const event = (id: string, version: number, resourceId = 'nft-1') => ({
  id,
  version,
  resource: { type: 'nft', id: resourceId },
})

describe('EventLedger', () => {
  it('accepts newer versions in order', () => {
    const ledger = createEventLedger()
    expect(ledger.check(event('e1', 1))).toBe('accept')
    expect(ledger.check(event('e2', 2))).toBe('accept')
  })

  it('flags redelivered events as duplicates', () => {
    const ledger = createEventLedger()
    ledger.check(event('e1', 1))
    expect(ledger.check(event('e1', 1))).toBe('duplicate')
  })

  it('flags older or equal versions as stale, per resource', () => {
    const ledger = createEventLedger()
    ledger.check(event('e2', 2))
    expect(ledger.check(event('e1', 1))).toBe('stale')
    expect(ledger.check(event('e3', 2))).toBe('stale')
    expect(ledger.check(event('e4', 1, 'nft-2'))).toBe('accept')
  })

  it('forgets everything on reset', () => {
    const ledger = createEventLedger()
    ledger.check(event('e1', 5))
    ledger.reset()
    expect(ledger.check(event('e1', 1))).toBe('accept')
  })

  it('evicts the oldest ids beyond capacity', () => {
    const ledger = createEventLedger({ capacity: 2 })
    ledger.check(event('e1', 1, 'a'))
    ledger.check(event('e2', 1, 'b'))
    ledger.check(event('e3', 1, 'c'))
    // e1 was evicted, so it is no longer a duplicate (its version still guards it).
    expect(ledger.check(event('e1', 1, 'a'))).toBe('stale')
  })
})
