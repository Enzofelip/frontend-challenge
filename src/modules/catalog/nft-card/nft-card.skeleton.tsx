import { Skeleton } from '@/shared/ui/skeleton'

/** Mirrors NftCard's box model so swapping skeleton → card causes no layout shift. */
export function NftCardSkeleton() {
  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl bg-card"
      data-testid="nft-card-skeleton"
    >
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-[1.375rem] w-3/4" />
          <div className="flex items-center gap-2">
            <Skeleton className="size-6 rounded-full" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-9" />
          <Skeleton className="h-9" />
        </div>
      </div>
    </div>
  )
}
