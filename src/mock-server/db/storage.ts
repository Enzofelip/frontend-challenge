/** Where the mock database snapshot lives. Two adapters: browser (refresh-safe) and memory (unit tests). */
export type StorageAdapter = {
  load: () => unknown
  save: (state: unknown) => void
  clear: () => void
}

export function localStorageAdapter(key: string): StorageAdapter {
  return {
    load() {
      try {
        const raw = window.localStorage.getItem(key)
        return raw ? (JSON.parse(raw) as unknown) : null
      } catch {
        return null
      }
    },
    save(state) {
      try {
        window.localStorage.setItem(key, JSON.stringify(state))
      } catch {
        // Quota or private mode: state lives in memory for this page only.
      }
    },
    clear() {
      try {
        window.localStorage.removeItem(key)
      } catch {
        // ignore
      }
    },
  }
}

export function memoryAdapter(initial: unknown = null): StorageAdapter {
  let snapshot = initial
  return {
    load: () => snapshot,
    save: (state) => {
      snapshot = structuredClone(state)
    },
    clear: () => {
      snapshot = null
    },
  }
}
