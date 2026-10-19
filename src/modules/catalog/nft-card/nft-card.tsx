import { Link } from '@tanstack/react-router'
import type { NftSummary } from '@/contracts/catalog'
import { cn } from '@/shared/lib/utils'
import { EthAmount } from '@/shared/kernel'

/**
 * Catalog card, reused by the highlights and the catalog grid. The whole card
 * is one link (one tab stop); availability is conveyed by text, not color only.
 */
export function NftCard({ nft, priority = false }: { nft: NftSummary; priority?: boolean }) {
  const soldOut = nft.available === 0

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-xl bg-card focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
      data-testid="nft-card"
      data-nft-id={nft.id}
    >
      <div className="aspect-square overflow-hidden">
        <img
          src={nft.image.src}
          alt={nft.image.alt}
          width={nft.image.width}
          height={nft.image.height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={cn(
            'size-full object-cover transition-transform duration-300 group-hover:scale-105',
            soldOut && 'opacity-60',
          )}
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg leading-tight font-semibold">
            <Link
              to="/nfts/$nftId"
              params={{ nftId: nft.id }}
              className="outline-none after:absolute after:inset-0 after:content-['']"
            >
              {nft.name}
            </Link>
          </h3>
          <p className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
            <img
              src={nft.creator.avatar.src}
              alt=""
              width={24}
              height={24}
              loading="lazy"
              className="size-6 rounded-full"
            />
            {nft.creator.name}
          </p>
        </div>

        <dl className="mt-auto grid grid-cols-2 gap-2 font-mono text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Price from</dt>
            <dd data-testid="nft-price">{EthAmount.format(nft.priceFrom)} ETH</dd>
          </div>
          <div className="text-right">
            <dt className="text-xs text-muted-foreground">Availability</dt>
            <dd data-testid="nft-availability">{soldOut ? 'Sold out' : `${nft.available} left`}</dd>
          </div>
        </dl>
      </div>
    </article>
  )
}
