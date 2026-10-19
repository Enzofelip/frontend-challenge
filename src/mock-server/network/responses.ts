import { HttpResponse } from 'msw'
import type { z } from 'zod'
import type { ApiErrorBody, ApiErrorCode } from '@/contracts/errors'

const RETRYABLE: ReadonlySet<ApiErrorCode> = new Set(['TRANSIENT'])

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  fieldErrors?: Record<string, Array<string>>,
) {
  const body: ApiErrorBody = {
    error: { code, message, retryable: RETRYABLE.has(code), ...(fieldErrors && { fieldErrors }) },
  }
  return HttpResponse.json(body, { status })
}

/**
 * Responds with a body validated against the same contract the client uses,
 * so a mock can never drift from the published contract unnoticed.
 */
export function contractJson<Schema extends z.ZodType>(
  schema: Schema,
  body: z.input<Schema>,
  init?: ResponseInit,
) {
  return HttpResponse.json(schema.parse(body) as never, init)
}

/** Flattens zod issues into the contract's `fieldErrors` shape. */
export function toFieldErrors(error: z.ZodError): Record<string, Array<string>> {
  const fieldErrors: Record<string, Array<string>> = {}
  for (const issue of error.issues) {
    const field = issue.path.join('.') || '_'
    ;(fieldErrors[field] ??= []).push(issue.message)
  }
  return fieldErrors
}
