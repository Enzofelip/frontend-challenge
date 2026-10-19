import { z } from 'zod'
import { UserId } from '@/shared/kernel'
import { imageRefSchema } from './http'

export const sessionUserSchema = z.object({
  id: UserId,
  name: z.string(),
  email: z.email(),
  avatar: imageRefSchema.nullable(),
})
export type SessionUser = z.infer<typeof sessionUserSchema>

export const sessionSchema = z.object({
  user: sessionUserSchema,
  expiresAt: z.iso.datetime(),
})
export type Session = z.infer<typeof sessionSchema>

/** GET /auth/session → 200 { session } | 401 UNAUTHENTICATED | 401 SESSION_EXPIRED */
export const sessionResponseSchema = z.object({ session: sessionSchema })

/** POST /auth/login and POST /auth/signup respond with the session and a bearer token. */
export const authResponseSchema = z.object({
  session: sessionSchema,
  accessToken: z.string().min(1),
})
export type AuthResponse = z.infer<typeof authResponseSchema>

export const loginRequestSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
})
export type LoginRequest = z.infer<typeof loginRequestSchema>

export const signupRequestSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.email(),
  password: z.string().min(8).max(72),
})
export type SignupRequest = z.infer<typeof signupRequestSchema>
