import { isAxiosError } from 'axios'
import type { z } from 'zod'
import { apiErrorBodySchema, type ApiErrorCode } from '@/contracts/errors'

/** Failures detected on the client side, with no API error body to read. */
export type ClientErrorCode = 'NETWORK' | 'TIMEOUT' | 'CANCELLED' | 'CONTRACT_VIOLATION' | 'UNKNOWN'
export type ErrorCode = ApiErrorCode | ClientErrorCode

/**
 * The only error type that leaves the HTTP seam. Queries, mutations and UI
 * branch on `code`; `retryable` drives the retry policy.
 */
export class ApiError extends Error {
  override readonly name = 'ApiError'

  constructor(
    readonly code: ErrorCode,
    message: string,
    readonly options: {
      status?: number | null
      retryable?: boolean
      fieldErrors?: Record<string, Array<string>>
      cause?: unknown
    } = {},
  ) {
    super(message, { cause: options.cause })
  }

  get status() {
    return this.options.status ?? null
  }

  get retryable() {
    return this.options.retryable ?? false
  }

  get fieldErrors() {
    return this.options.fieldErrors ?? {}
  }

  is(...codes: Array<ErrorCode>) {
    return codes.includes(this.code)
  }

  static contractViolation(url: string | undefined, issues: z.ZodError) {
    return new ApiError('CONTRACT_VIOLATION', `Response from ${url ?? 'API'} broke its contract`, {
      cause: issues,
    })
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

/** Normalizes anything thrown by axios (or our own code) into an ApiError. */
export function toApiError(error: unknown): ApiError {
  if (isApiError(error)) return error
  if (!isAxiosError(error)) {
    return new ApiError('UNKNOWN', error instanceof Error ? error.message : 'Unexpected error', {
      cause: error,
    })
  }

  if (error.code === 'ERR_CANCELED') {
    return new ApiError('CANCELLED', 'Request cancelled', { cause: error })
  }
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return new ApiError('TIMEOUT', 'The server took too long to answer', {
      retryable: true,
      cause: error,
    })
  }
  if (!error.response) {
    return new ApiError('NETWORK', 'Network unavailable', { retryable: true, cause: error })
  }

  const { status, data } = error.response
  const body = apiErrorBodySchema.safeParse(data)
  if (body.success) {
    const { code, message, retryable, fieldErrors } = body.data.error
    return new ApiError(code, message, { status, retryable, fieldErrors, cause: error })
  }
  return new ApiError(status >= 500 ? 'TRANSIENT' : 'UNKNOWN', `HTTP ${status}`, {
    status,
    retryable: status >= 500,
    cause: error,
  })
}
