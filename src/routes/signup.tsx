import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from './-layout/page-placeholder'

export const Route = createFileRoute('/signup')({
  head: () => ({ meta: [{ title: 'Create account · NFT Marketplace' }] }),
  component: () => <PagePlaceholder title="Create account" slice="identity" />,
})
