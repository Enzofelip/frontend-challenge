import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from '../../-layout/page-placeholder'

export const Route = createFileRoute('/_authenticated/orders/$orderId')({
  head: () => ({ meta: [{ title: 'Order · NFT Marketplace' }] }),
  component: () => <PagePlaceholder title="Order" slice="checkout & orders" />,
})
