import { QueryClientProvider, useQuery, type QueryClient } from '@tanstack/react-query'
import { lazy, Suspense, type ReactNode } from 'react'
import { readAccessToken, sessionQueryOptions } from '@/modules/identity'
import { LiveAnnouncerProvider } from '@/shared/a11y'
import { RealtimeProvider, type RealtimeClient } from '@/shared/realtime'
import { Toaster } from '@/shared/ui/sonner'
import { env } from './env'

const QueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
    )
  : null

// Demo build only: lets evaluators switch scenarios and fire server events.
// It talks to MSW over HTTP, like any other client.
const MockDevtools = env.mocksEnabled
  ? lazy(() => import('@/mock-server/devtools/mock-devtools'))
  : null

/** Binds the socket to whoever the session says is signed in. */
function SessionRealtime({ client, children }: { client: RealtimeClient; children: ReactNode }) {
  const { data: session } = useQuery(sessionQueryOptions)
  const userId = session?.user.id ?? null
  return (
    <RealtimeProvider
      client={client}
      identity={{ userId, token: userId ? readAccessToken() : null }}
    >
      {children}
    </RealtimeProvider>
  )
}

export function AppProviders({
  queryClient,
  realtimeClient,
  children,
}: {
  queryClient: QueryClient
  realtimeClient: RealtimeClient
  children: ReactNode
}) {
  return (
    <QueryClientProvider client={queryClient}>
      <LiveAnnouncerProvider>
        <SessionRealtime client={realtimeClient}>{children}</SessionRealtime>
        <Toaster position="bottom-right" />
      </LiveAnnouncerProvider>
      <Suspense fallback={null}>
        {QueryDevtools && <QueryDevtools buttonPosition="bottom-left" />}
        {MockDevtools && <MockDevtools />}
      </Suspense>
    </QueryClientProvider>
  )
}
