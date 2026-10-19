import { getRouteApi } from '@tanstack/react-router'
import { useEffect, useId, useState } from 'react'
import {
  CATALOG_SORTS,
  NFT_CATEGORIES,
  applyCatalogChange,
  hasActiveFilters,
  toggleCategory,
  type CatalogSort,
  type NftCategory,
} from '@/modules/catalog'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'

const route = getRouteApi('/')

const CATEGORY_LABEL: Record<NftCategory, string> = {
  art: 'Art',
  collectibles: 'Collectibles',
  music: 'Music',
  photography: 'Photography',
  video: 'Video',
  utility: 'Utility',
  sport: 'Sport',
  'virtual-worlds': 'Virtual worlds',
}

const SORT_LABEL: Record<CatalogSort, string> = {
  featured: 'Featured',
  newest: 'Newest',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  'name-asc': 'Name: A to Z',
}

const SEARCH_DEBOUNCE_MS = 300

/**
 * Every control writes to the URL (the single source of truth); the catalog
 * query reacts to the URL. Typing replaces the history entry, discrete
 * filter changes push one, so Back undoes the last filter.
 */
export function CatalogFilters() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const searchId = useId()
  const sortId = useId()
  const availableId = useId()

  const [draft, setDraft] = useState(search.q)
  const [syncedQ, setSyncedQ] = useState(search.q)
  // Follow the URL when it changes from elsewhere (Back/Forward, "Clear filters").
  if (search.q !== syncedQ) {
    setSyncedQ(search.q)
    setDraft(search.q)
  }

  useEffect(() => {
    if (draft.trim() === search.q) return
    const timer = window.setTimeout(() => {
      void navigate({ search: (prev) => applyCatalogChange(prev, { q: draft }), replace: true })
    }, SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [draft, search.q, navigate])

  return (
    <div className="flex flex-col gap-6" data-testid="catalog-filters">
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor={searchId}>Search</Label>
          <Input
            id={searchId}
            type="search"
            placeholder="Search by NFT or creator"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="flex flex-col gap-2 md:w-56">
          <Label htmlFor={sortId}>Sort by</Label>
          <select
            id={sortId}
            value={search.sort}
            onChange={(event) =>
              void navigate({
                search: (prev) =>
                  applyCatalogChange(prev, { sort: event.target.value as CatalogSort }),
              })
            }
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
          >
            {CATALOG_SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {SORT_LABEL[sort]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Categories</legend>
          {NFT_CATEGORIES.map((category) => {
            const active = search.category.includes(category)
            return (
              <button
                key={category}
                type="button"
                aria-pressed={active}
                onClick={() => void navigate({ search: (prev) => toggleCategory(prev, category) })}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-sm transition-colors',
                  active ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-card',
                )}
              >
                {CATEGORY_LABEL[category]}
              </button>
            )
          })}
        </fieldset>

        <div className="flex items-center gap-2">
          <input
            id={availableId}
            type="checkbox"
            checked={search.available}
            onChange={(event) =>
              void navigate({
                search: (prev) => applyCatalogChange(prev, { available: event.target.checked }),
              })
            }
            className="size-4 accent-primary"
          />
          <Label htmlFor={availableId}>Available only</Label>
        </div>

        {hasActiveFilters(search) && (
          <Button variant="link" onClick={() => void navigate({ search: {} })}>
            Clear filters
          </Button>
        )}
      </div>
    </div>
  )
}
