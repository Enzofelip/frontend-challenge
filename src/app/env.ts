import { z } from 'zod'

/** Typed, validated Vite env. See .env.example for documentation. */
const envSchema = z.object({
  VITE_API_MOCKING: z.enum(['enabled', 'disabled']).default('disabled'),
  /** API origin; empty = same origin as the app (required for MSW in the browser). */
  VITE_API_ORIGIN: z.string().default(''),
  /** Socket.IO origin; empty = same origin. */
  VITE_REALTIME_URL: z.string().default(''),
})

const parsed = envSchema.parse(import.meta.env)

export const env = {
  mocksEnabled: parsed.VITE_API_MOCKING === 'enabled',
  apiOrigin: parsed.VITE_API_ORIGIN,
  realtimeUrl: parsed.VITE_REALTIME_URL,
}
