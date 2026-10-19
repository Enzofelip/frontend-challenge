import { createFileRoute } from '@tanstack/react-router'
import { PagePlaceholder } from '../-layout/page-placeholder'

export const Route = createFileRoute('/_authenticated/wallets')({
  head: () => ({ meta: [{ title: 'Wallets · NFT Marketplace' }] }),
  component: () => <PagePlaceholder title="Wallets" slice="wallets" />,
})
