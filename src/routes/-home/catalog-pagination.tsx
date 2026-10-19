import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { goToPage } from '@/modules/catalog'
import { cn } from '@/shared/lib/utils'

/** Real links (crawlable, open-in-new-tab, history-friendly); only `page` changes. */
export function CatalogPagination({ page, totalPages }: { page: number; totalPages: number }) {
  if (totalPages <= 1) return null

  const linkClass =
    'inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-md px-3 font-mono text-sm hover:bg-card aria-disabled:pointer-events-none aria-disabled:opacity-40'

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-2">
      <Link
        from="/"
        to="."
        search={(prev) => goToPage(prev, page - 1)}
        aria-disabled={page <= 1}
        tabIndex={page <= 1 ? -1 : undefined}
        className={linkClass}
        rel="prev"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Previous
      </Link>
      <ol className="flex items-center gap-1">
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((target) => (
          <li key={target}>
            <Link
              from="/"
              to="."
              search={(prev) => goToPage(prev, target)}
              aria-current={target === page ? 'page' : undefined}
              aria-label={`Page ${target}`}
              className={cn(
                linkClass,
                target === page && 'bg-primary text-primary-foreground hover:bg-primary',
              )}
            >
              {target}
            </Link>
          </li>
        ))}
      </ol>
      <Link
        from="/"
        to="."
        search={(prev) => goToPage(prev, page + 1)}
        aria-disabled={page >= totalPages}
        tabIndex={page >= totalPages ? -1 : undefined}
        className={linkClass}
        rel="next"
      >
        Next
        <ChevronRight aria-hidden="true" className="size-4" />
      </Link>
    </nav>
  )
}
