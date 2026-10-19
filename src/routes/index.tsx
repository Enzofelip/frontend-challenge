import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import {
  CATALOG_SEARCH_DEFAULTS,
  catalogQueries,
  catalogSearchSchema,
  toCatalogListParams,
} from '@/modules/catalog'
import { CatalogSection } from './-home/catalog-section'
import { HighlightsSection } from './-home/highlights-section'

export const Route = createFileRoute('/')({
  validateSearch: catalogSearchSchema,
  search: { middlewares: [stripSearchParams(CATALOG_SEARCH_DEFAULTS)] },
  loaderDeps: ({ search }) => toCatalogListParams(search),
  // Start fetching before the component mounts; the component renders
  // skeletons instead of blocking navigation, so filters feel instant.
  loader: ({ context: { queryClient }, deps }) => {
    void queryClient.prefetchQuery(catalogQueries.list(deps))
    void queryClient.prefetchQuery(catalogQueries.highlights())
  },
  head: () => ({ meta: [{ title: 'Marketplace · NFT Marketplace' }] }),
  component: HomePage,
})

function HomePage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-16 px-4 py-10 sm:px-8 sm:py-16">
      <header className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-4xl leading-tight font-semibold sm:text-5xl">
          Discover digital art & collect NFTs
        </h1>
        <p className="text-lg text-muted-foreground">
          Browse, filter and buy editions from independent creators.
        </p>
      </header>
      <HighlightsSection />
      <CatalogSection />
    </div>
  )
}
