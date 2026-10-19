import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { PagePlaceholder } from './-layout/page-placeholder'

/** Only same-origin paths are accepted as a post-login destination (no open redirect). */
const safeRedirect = z
  .string()
  .refine((value) => value.startsWith('/') && !value.startsWith('//'))
  .optional()
  .catch(undefined)

export const Route = createFileRoute('/login')({
  validateSearch: z.object({
    redirect: safeRedirect,
    reason: z.enum(['expired']).optional().catch(undefined),
  }),
  head: () => ({ meta: [{ title: 'Sign in · NFT Marketplace' }] }),
  component: () => <PagePlaceholder title="Sign in" slice="identity" />,
})
