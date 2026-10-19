import axios, { type AxiosRequestConfig } from 'axios'
import type { z } from 'zod'
import { API_PREFIX } from '@/contracts/http'
import { ApiError, toApiError } from './api-error'

/**
 * Hooks the composition root (app/) plugs in, so this layer never depends on
 * a bounded context (e.g. identity owns the token, not the HTTP client).
 */
type HttpHooks = {
  getAccessToken: () => string | null
  getExtraHeaders: () => Record<string, string>
  onSessionExpired: (error: ApiError) => void
}

let hooks: HttpHooks = {
  getAccessToken: () => null,
  getExtraHeaders: () => ({}),
  onSessionExpired: () => {},
}

const http = axios.create({
  baseURL: API_PREFIX,
  timeout: 10_000,
  headers: { Accept: 'application/json' },
  // category=art&category=music (no brackets), as documented in the contract.
  paramsSerializer: { indexes: null },
})

http.interceptors.request.use((config) => {
  const token = hooks.getAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  for (const [name, value] of Object.entries(hooks.getExtraHeaders())) {
    config.headers.set(name, value)
  }
  return config
})

http.interceptors.response.use(undefined, (error: unknown) => {
  const apiError = toApiError(error)
  if (apiError.is('SESSION_EXPIRED')) hooks.onSessionExpired(apiError)
  return Promise.reject(apiError)
})

export function configureHttp(options: { origin?: string } & Partial<HttpHooks>) {
  const { origin, ...nextHooks } = options
  if (origin !== undefined) http.defaults.baseURL = `${origin}${API_PREFIX}`
  hooks = { ...hooks, ...nextHooks }
}

/**
 * The single way modules call the API: performs the request through axios
 * and validates the body against the contract schema. Rejects only with
 * ApiError.
 */
export async function apiRequest<Schema extends z.ZodType>(
  schema: Schema,
  config: AxiosRequestConfig,
): Promise<z.output<Schema>> {
  const response = await http.request<unknown>(config)
  const parsed = schema.safeParse(response.data)
  if (!parsed.success) throw ApiError.contractViolation(config.url, parsed.error)
  return parsed.data
}

/** For endpoints that answer 204 / no meaningful body. */
export async function apiCommand(config: AxiosRequestConfig): Promise<void> {
  await http.request(config)
}
