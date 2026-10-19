import { z } from 'zod'
import { EditionId, NftId, OrderId, UserId, ethDecimalSchema } from '@/shared/kernel'
import { orderStatusSchema } from './orders'

/**
 * Socket.IO path (default namespace only — see ADR-0001). Not the default
 * `/socket.io/`: MSW strips that prefix before matching, which would make the
 * mock collide with any other WebSocket on the origin root (e.g. Vite HMR).
 */
export const REALTIME_PATH = '/realtime/'

/**
 * Who may receive an event. Public events go to every connection; user events
 * only to connections authenticated as that user. The client drops user
 * events that do not belong to the current session.
 */
export const eventScopeSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('public') }),
  z.object({ kind: z.literal('user'), userId: UserId }),
])
export type EventScope = z.infer<typeof eventScopeSchema>

/**
 * Every event carries a stable identity (`id`, for de-duplication), the
 * affected resource, and the resource `version` after the change (for
 * ordering: the client never applies a version older than what it has).
 */
const envelope = <Type extends string, ResourceType extends string, Data extends z.ZodType>(
  type: Type,
  resourceType: ResourceType,
  data: Data,
) =>
  z.object({
    id: z.string().min(1),
    type: z.literal(type),
    resource: z.object({ type: z.literal(resourceType), id: z.string().min(1) }),
    version: z.number().int().min(0),
    occurredAt: z.iso.datetime(),
    scope: eventScopeSchema,
    data,
  })

export const nftUpdatedEventSchema = envelope(
  'nft.updated',
  'nft',
  z.object({
    nftId: NftId,
    priceFrom: ethDecimalSchema,
    available: z.number().int().min(0),
    editions: z.array(
      z.object({
        id: EditionId,
        price: ethDecimalSchema,
        available: z.number().int().min(0),
      }),
    ),
  }),
)
export type NftUpdatedEvent = z.infer<typeof nftUpdatedEventSchema>
export type NftUpdatedEventInput = z.input<typeof nftUpdatedEventSchema>

export const orderUpdatedEventSchema = envelope(
  'order.updated',
  'order',
  z.object({
    orderId: OrderId,
    status: orderStatusSchema,
    reason: z.string().nullable(),
  }),
)
export type OrderUpdatedEvent = z.infer<typeof orderUpdatedEventSchema>

export const realtimeEventSchema = z.discriminatedUnion('type', [
  nftUpdatedEventSchema,
  orderUpdatedEventSchema,
])
export type RealtimeEvent = z.infer<typeof realtimeEventSchema>
/** What the server emits (pre-canonicalization input shape). */
export type RealtimeEventInput = z.input<typeof realtimeEventSchema>
export type RealtimeEventType = RealtimeEvent['type']
export type RealtimeEventOf<Type extends RealtimeEventType> = Extract<RealtimeEvent, { type: Type }>

export const REALTIME_EVENT_TYPES = realtimeEventSchema.options.map(
  (option) => option.shape.type.value,
) as ReadonlyArray<RealtimeEventType>
