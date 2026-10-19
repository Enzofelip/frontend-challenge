import { useId, useState, type FormEvent } from 'react'

type ControlState = {
  scenario: string
  scenarios: Array<{ id: string; label: string; description: string }>
  connections: number
  recentEvents: Array<{
    id: string
    type: string
    resource: { type: string; id: string }
    version: number
  }>
}

async function control<T = unknown>(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(`/__mock${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) throw new Error(`Mock control ${path} failed (${response.status})`)
  return (await response.json()) as T
}

const buttonClass =
  'rounded-md border border-neutral-500 px-3 py-1.5 text-xs font-semibold hover:bg-neutral-700 disabled:opacity-50'
const fieldClass = 'rounded-md border border-neutral-500 bg-neutral-900 px-2 py-1 text-xs'

/**
 * Demo-only control panel for the simulated backend. Like Playwright, it
 * acts as an external actor: it calls /__mock/* over HTTP and never touches
 * the app's cache or components. Changes reach the UI through REST/Socket.IO.
 */
export default function MockDevtools() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<ControlState | null>(null)
  const [message, setMessage] = useState('')
  const [nftId, setNftId] = useState('nft-001')
  const [price, setPrice] = useState('0.5')
  const panelId = useId()
  const ids = { scenario: useId(), nft: useId(), price: useId() }

  const refresh = async () => setState(await control<ControlState>('GET', '/state'))

  const run = async (label: string, action: () => Promise<unknown>) => {
    try {
      await action()
      setMessage(`${label}: ok`)
      await refresh()
    } catch (error) {
      setMessage(`${label}: ${error instanceof Error ? error.message : 'failed'}`)
    }
  }

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next) void refresh()
  }

  const resetTo = async (scenario: string) => {
    await control('POST', '/reset', { scenario })
    window.location.reload()
  }

  const patchEdition = (patch: { price?: string; available?: number }) =>
    run('nft.updated', () =>
      control('PATCH', `/nfts/${nftId}`, { editions: [{ id: `${nftId}-standard`, ...patch }] }),
    )

  const onPriceSubmit = (event: FormEvent) => {
    event.preventDefault()
    void patchEdition({ price })
  }

  const lastEvent = state?.recentEvents.at(-1)

  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-2 font-mono text-neutral-100">
      {open && (
        <section
          id={panelId}
          aria-label="Mock server controls"
          className="w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-neutral-600 bg-neutral-800 p-4 shadow-xl"
        >
          <h2 className="mb-3 text-sm font-bold">Mock server</h2>

          <div className="flex flex-col gap-3 text-xs">
            <div className="flex flex-col gap-1">
              <label htmlFor={ids.scenario}>Scenario (resets all data)</label>
              <select
                id={ids.scenario}
                className={fieldClass}
                value={state?.scenario ?? ''}
                onChange={(event) => void resetTo(event.target.value)}
              >
                {state?.scenarios.map((scenario) => (
                  <option key={scenario.id} value={scenario.id} title={scenario.description}>
                    {scenario.label}
                  </option>
                ))}
              </select>
            </div>

            <form className="flex flex-col gap-1" onSubmit={onPriceSubmit}>
              <label htmlFor={ids.nft}>NFT id</label>
              <input
                id={ids.nft}
                className={fieldClass}
                value={nftId}
                onChange={(event) => setNftId(event.target.value)}
              />
              <label htmlFor={ids.price}>New standard-edition price (ETH)</label>
              <div className="flex gap-2">
                <input
                  id={ids.price}
                  className={`${fieldClass} flex-1`}
                  inputMode="decimal"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                />
                <button type="submit" className={buttonClass}>
                  Change price
                </button>
              </div>
              <button
                type="button"
                className={buttonClass}
                onClick={() => void patchEdition({ available: 0 })}
              >
                Sell out standard edition
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={buttonClass}
                onClick={() => void run('drop', () => control('POST', '/realtime/drop'))}
              >
                Drop socket
              </button>
              <button
                type="button"
                className={buttonClass}
                disabled={!lastEvent}
                onClick={() =>
                  lastEvent &&
                  void run('replay', () =>
                    control('POST', '/realtime/replay', { eventId: lastEvent.id }),
                  )
                }
              >
                Replay last event
              </button>
            </div>

            <p>
              Sockets: {state?.connections ?? '–'} · Last event:{' '}
              {lastEvent ? `${lastEvent.type} ${lastEvent.resource.id} v${lastEvent.version}` : '–'}
            </p>
            <p role="status" className="min-h-4 text-neutral-300">
              {message}
            </p>
          </div>
        </section>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className="rounded-full border border-neutral-500 bg-neutral-800 px-4 py-2 text-xs font-bold shadow-lg hover:bg-neutral-700"
      >
        Mocks
      </button>
    </div>
  )
}
