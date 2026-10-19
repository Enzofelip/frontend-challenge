import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from '../-layout/page-placeholder'

export const Route = createFileRoute('/_authenticated/profile')({
  head: () => ({ meta: [{ title: 'Profile · NFT Marketplace' }] }),
  component: () => <PagePlaceholder title="Collector profile" slice="collector" />,
})
