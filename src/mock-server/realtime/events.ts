import type { NftUpdatedEventInput, RealtimeEventInput } from '@/contracts/events'
import type { MockDb } from '../db/mock-db'

/** Event ids come from a persisted sequence: unique across reloads of the same scenario. */
function nextEventId(db: MockDb) {
  return db.write((draft) => {
    draft.eventSeq += 1
    return `evt-${String(draft.eventSeq).padStart(6, '0')}`
  })
}

export function nftUpdatedEvent(
  db: MockDb,
  update: { version: number; data: NftUpdatedEventInput['data'] },
): RealtimeEventInput {
  return {
    id: nextEventId(db),
    type: 'nft.updated',
    resource: { type: 'nft', id: update.data.nftId },
    version: update.version,
    occurredAt: new Date().toISOString(),
    scope: { kind: 'public' },
    data: update.data,
  }
}
