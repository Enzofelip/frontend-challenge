import { QueryClient } from '@tanstack/react-query'
import { isApiError } from '@/shared/http'

const MAX_QUERY_RETRIES = 2

/**
 * Cache policy (documented in ARCHITECTURE.md → "Estratégia de cache"):
 * - staleTime 30s: catalog data is also pushed by realtime events, so
 *   background refetches can be infrequent.
 * - retries: only failures the API marks as retryable (5xx, network,
 *   timeout), at most twice with exponential backoff. 4xx never retries.
 * - mutations never retry automatically; order submission handles its own
 *   retries with the same Idempotency-Key.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        retry: (failureCount, error) =>
          isApiError(error) && error.retryable && failureCount < MAX_QUERY_RETRIES,
        retryDelay: (attempt) => Math.min(500 * 2 ** attempt, 4_000),
      },
      mutations: {
        retry: false,
      },
    },
  })
}
