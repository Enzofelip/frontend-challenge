import { z } from 'zod'

/** Quantities are positive integers. */
export const quantitySchema = z.number().int().min(1)
export type Quantity = z.infer<typeof quantitySchema>

/** Clamps a requested quantity into [1, max]. Returns 0 when nothing is purchasable. */
export function clampQuantity(requested: number, max: number): number {
  if (max < 1) return 0
  if (!Number.isFinite(requested)) return 1
  return Math.min(Math.max(Math.trunc(requested), 1), Math.trunc(max))
}
