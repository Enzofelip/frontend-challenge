import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { z } from 'zod'
import { catalogQueries } from '@/modules/catalog'
import { isApiError } from '@/shared/http'
import { NotFoundPage } from '../-layout/not-found-page'
import { NftDetailSkeleton } from './-detail/nft-detail.skeleton'
import { NftDetailView } from './-detail/nft-detail-view'

export const Route = createFileRoute('/nfts/$nftId')({
  validateSearch: z.object({ edition: z.string().optional().catch(undefined) }),
  loader: async ({ context: { queryClient }, params: { nftId } }) => {
    try {
      const nft = await queryClient.ensureQueryData(catalogQueries.detail(nftId))
      return { title: nft.name }
    } catch (error) {
      if (isApiError(error) && error.is('NOT_FOUND')) throw notFound()
      throw error
    }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.title ?? 'NFT'} · NFT Marketplace` }],
  }),
  pendingComponent: NftDetailSkeleton,
  notFoundComponent: () => (
    <NotFoundPage
      title="NFT not found"
      message="This NFT does not exist or was removed from the catalog."
    />
  ),
  component: NftDetailPage,
})

function NftDetailPage() {
  const { nftId } = Route.useParams()
  // Subscribed (not just loaded) so realtime price/availability updates re-render.
  const { data: nft } = useSuspenseQuery(catalogQueries.detail(nftId))
  return <NftDetailView nft={nft} />
}
