import { queryOptions } from '@tanstack/react-query'
import { fetchSession } from './api'

export const identityKeys = {
  session: ['session'] as const,
}

export const sessionQueryOptions = queryOptions({
  queryKey: identityKeys.session,
  queryFn: ({ signal }) => fetchSession(signal),
  staleTime: 60_000,
})
