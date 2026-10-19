import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from '../-layout/page-placeholder'

export const Route = createFileRoute('/_authenticated/checkout')({
  head: () => ({ meta: [{ title: 'Checkout · NFT Marketplace' }] }),
  component: () => <PagePlaceholder title="Checkout" slice="checkout & orders" />,
})
