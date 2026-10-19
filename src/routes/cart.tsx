import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from './-layout/page-placeholder'

export const Route = createFileRoute('/cart')({
  head: () => ({ meta: [{ title: 'Cart · NFT Marketplace' }] }),
  component: () => <PagePlaceholder title="Your cart" slice="cart & pricing" />,
})
