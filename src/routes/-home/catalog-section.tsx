import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import {
  CATALOG_PAGE_SIZE,
  NftCard,
  NftCardSkeleton,
  catalogQueries,
  hasActiveFilters,
  toCatalogListParams,
} from '@/modules/catalog'
import { isApiError } from '@/shared/http'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { CatalogFilters } from './catalog-filters'
import { CatalogPagination } from './catalog-pagination'

const route = getRouteApi('/')

export function CatalogSection() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const query = useQuery(catalogQueries.list(toCatalogListParams(search)))
  const { data, isPending, isError, isPlaceholderData, isFetching, error, refetch } = query

  const clearFilters = () => navigate({ search: {} })

  return (
    <section aria-labelledby="catalog-title" className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 id="catalog-title" className="text-2xl font-semibold sm:text-3xl">
          Browse the marketplace
        </h2>
        <p role="status" className="text-sm text-muted-foreground" data-testid="catalog-summary">
          {data && !isPending
            ? `${data.totalItems} ${data.totalItems === 1 ? 'result' : 'results'}`
            : 'Loading results…'}
        </p>
      </div>

      <CatalogFilters />

      {isError && data && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-card p-4"
        >
          <p>Could not refresh the results. You are seeing the last loaded page.</p>
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}

      {isPending ? (
        <ul aria-busy="true" aria-label="Loading NFTs" className={gridClass}>
          {Array.from({ length: CATALOG_PAGE_SIZE }, (_, index) => (
            <li key={index}>
              <NftCardSkeleton />
            </li>
          ))}
        </ul>
      ) : isError && !data ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-16 text-center"
        >
          <h3 className="text-xl font-semibold">We couldn&apos;t load the catalog</h3>
          <p className="text-muted-foreground">
            {isApiError(error) && error.retryable
              ? 'The marketplace is unreachable right now.'
              : 'Something unexpected happened.'}
          </p>
          <Button onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : data.items.length === 0 ? (
        <div
          className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-16 text-center"
          data-testid="catalog-empty"
        >
          <h3 className="text-xl font-semibold">No NFTs found</h3>
          <p className="text-muted-foreground">
            {hasActiveFilters(search)
              ? 'Try removing some filters.'
              : 'The catalog is empty for now.'}
          </p>
          {hasActiveFilters(search) && <Button onClick={clearFilters}>Clear filters</Button>}
        </div>
      ) : (
        <>
          <ul
            aria-busy={isPlaceholderData && isFetching}
            className={cn(gridClass, isPlaceholderData && 'opacity-60 transition-opacity')}
            data-testid="catalog-grid"
          >
            {data.items.map((nft) => (
              <li key={nft.id}>
                <NftCard nft={nft} />
              </li>
            ))}
          </ul>
          <CatalogPagination page={data.page} totalPages={data.totalPages} />
        </>
      )}
    </section>
  )
}

const gridClass = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
