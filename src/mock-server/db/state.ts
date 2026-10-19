import type { ImageRef } from '@/contracts/http'
import type { NftCategory } from '@/contracts/catalog'

/**
 * The simulated backend's own model. Plain strings/numbers (JSON-safe for
 * persistence); responses are shaped and validated through the contracts.
 */
export type CreatorRecord = { id: string; name: string; avatar: ImageRef }

export type EditionRecord = {
  id: string
  name: string
  price: string
  supply: number
  available: number
  maxPerOrder: number
}

export type NftRecord = {
  id: string
  name: string
  description: string
  category: NftCategory
  creatorId: string
  image: ImageRef
  gallery: Array<ImageRef>
  tags: Array<string>
  mintedAt: string
  featuredRank: number | null
  editions: Array<EditionRecord>
  /** Bumped on every price/availability change; carried by nft.updated. */
  version: number
}

export type UserRecord = {
  id: string
  name: string
  email: string
  avatar: ImageRef | null
}

export type SessionRecord = { token: string; userId: string; expiresAt: string }

export const MOCK_SCHEMA_VERSION = 1

export type MockState = {
  schemaVersion: typeof MOCK_SCHEMA_VERSION
  scenarioId: string
  creators: Record<string, CreatorRecord>
  nfts: Record<string, NftRecord>
  users: Record<string, UserRecord>
  sessions: Record<string, SessionRecord>
  /** How many times each scenario fault fired (persisted so refresh keeps determinism). */
  faultUses: Record<string, number>
  eventSeq: number
}
