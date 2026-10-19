import './styles/globals.css'

/**
 * Boot order matters:
 * 1. MSW must be running before the first request (and must patch
 *    WebSocket before socket.io-client is evaluated — the realtime client
 *    imports it lazily for that reason).
 * 2. The app chunk downloads in parallel with the worker registration.
 */
async function bootstrap() {
  const startMocks =
    import.meta.env.VITE_API_MOCKING === 'enabled'
      ? import('@/mock-server/browser').then(({ startMockServer }) => startMockServer())
      : Promise.resolve()

  const [{ renderApp }] = await Promise.all([import('./render'), startMocks])

  const container = document.getElementById('root')
  if (!container) throw new Error('#root not found')
  renderApp(container)
}

void bootstrap()
