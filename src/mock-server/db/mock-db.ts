import { buildInitialState } from '../fixtures'
import { getScenario, type Scenario } from '../scenarios/scenarios'
import { MOCK_SCHEMA_VERSION, type MockState } from './state'
import type { StorageAdapter } from './storage'

function isCompatible(value: unknown): value is MockState {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as Partial<MockState>).schemaVersion === MOCK_SCHEMA_VERSION
  )
}

/**
 * The simulated backend's database.
 *
 * Interface: read / write / reset / scenario. Every write runs on a draft
 * copy and is committed (and persisted) only if it does not throw, so a
 * handler failing midway never leaves half-applied state.
 */
export function createMockDb({ storage }: { storage: StorageAdapter }) {
  const persisted = storage.load()
  let state: MockState = isCompatible(persisted)
    ? persisted
    : buildInitialState(getScenario('default'))
  storage.save(state)

  return {
    read<Result>(selector: (state: Readonly<MockState>) => Result): Result {
      return selector(state)
    },

    write<Result>(mutate: (draft: MockState) => Result): Result {
      const draft = structuredClone(state)
      const result = mutate(draft)
      state = draft
      storage.save(state)
      return result
    },

    /** Restores a known scenario completely (catalog, users, sessions, counters). */
    reset(scenarioId: string) {
      state = buildInitialState(getScenario(scenarioId))
      storage.save(state)
    },

    get scenario(): Scenario {
      return getScenario(state.scenarioId)
    },
  }
}

export type MockDb = ReturnType<typeof createMockDb>
