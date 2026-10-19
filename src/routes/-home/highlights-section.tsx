import { useQuery } from '@tanstack/react-query'
import { NftCard, NftCardSkeleton, catalogQueries } from '@/modules/catalog'

const HIGHLIGHT_SLOTS = 3

export function HighlightsSection() {
  const { data, isPending, isError } = useQuery(catalogQueries.highlights())

  // Highlights are decorative on top of the catalog: on failure, the section steps aside.
  if (isError) return null

  return (
    <section
      aria-labelledby="highlights-title"
      aria-busy={isPending}
      className="flex flex-col gap-6"
    >
      <h2 id="highlights-title" className="text-2xl font-semibold sm:text-3xl">
        Trending collection
      </h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isPending
          ? Array.from({ length: HIGHLIGHT_SLOTS }, (_, index) => (
              <li key={index}>
                <NftCardSkeleton />
              </li>
            ))
          : data.slice(0, HIGHLIGHT_SLOTS).map((nft, index) => (
              <li key={nft.id}>
                <NftCard nft={nft} priority={index === 0} />
              </li>
            ))}
      </ul>
    </section>
  )
}
