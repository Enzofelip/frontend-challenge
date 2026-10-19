import { setupWorker } from 'msw/browser'
import { localStorageAdapter } from './db/storage'
import { createMockRuntime } from './runtime'
import { findScenario } from './scenarios/scenarios'

const STORAGE_KEY = 'nft-mock:db'

/**
 * `?scenario=<id>` on any URL resets the simulated backend to that scenario,
 * then the parameter is removed so the app router never sees it.
 */
function takeScenarioRequest(): string | null {
  const url = new URL(window.location.href)
  const requested = url.searchParams.get('scenario')
  if (requested === null) return null
  url.searchParams.delete('scenario')
  window.history.replaceState(window.history.state, '', url)
  if (!findScenario(requested)) {
    console.warn(`[mocks] unknown scenario "${requested}", keeping the current state`)
    return null
  }
  return requested
}

export async function startMockServer() {
  const runtime = createMockRuntime({ storage: localStorageAdapter(STORAGE_KEY) })
  const requested = takeScenarioRequest()
  if (requested) runtime.reset(requested)

  const worker = setupWorker(...runtime.handlers)
  await worker.start({
    onUnhandledRequest: 'bypass',
    quiet: import.meta.env.PROD,
    serviceWorker: { url: '/mockServiceWorker.js' },
  })
  console.info(`[mocks] active — scenario "${runtime.db.scenario.id}"`)
}
