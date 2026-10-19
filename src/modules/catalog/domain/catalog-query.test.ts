import { describe, expect, it } from 'vitest'
import {
  applyCatalogChange,
  catalogSearchSchema,
  goToPage,
  hasActiveFilters,
  toCatalogListParams,
  toggleCategory,
} from './catalog-query'

const parse = (input: Record<string, unknown>) => catalogSearchSchema.parse(input)

describe('catalogSearchSchema', () => {
  it('fills defaults for an empty URL', () => {
    expect(parse({})).toEqual({
      q: '',
      category: [],
      available: false,
      priceMin: undefined,
      priceMax: undefined,
      sort: 'featured',
      page: 1,
    })
  })

  it('falls back field by field on malformed values instead of failing', () => {
    const search = parse({
      q: 42,
      category: ['art', 'nope'],
      sort: 'random',
      page: -3,
      priceMin: '1e5',
    })
    expect(search.q).toBe('42')
    expect(search.category).toEqual([])
    expect(search.sort).toBe('featured')
    expect(search.page).toBe(1)
    expect(search.priceMin).toBeUndefined()
  })

  it('canonicalizes category order and duplicates', () => {
    expect(parse({ category: ['music', 'art', 'music'] }).category).toEqual(['art', 'music'])
  })

  it('canonicalizes prices (the router may hand them over as numbers)', () => {
    expect(parse({ priceMin: 0.5, priceMax: '2.00' })).toMatchObject({
      priceMin: '0.5',
      priceMax: '2',
    })
  })
})

describe('catalog changes', () => {
  const onPage3 = parse({ page: 3, category: ['art'] })

  it('resets pagination when a filter, search or sort changes', () => {
    expect(applyCatalogChange(onPage3, { q: 'ape' }).page).toBe(1)
    expect(applyCatalogChange(onPage3, { sort: 'price-asc' }).page).toBe(1)
    expect(toggleCategory(onPage3, 'music')).toMatchObject({ page: 1, category: ['art', 'music'] })
  })

  it('keeps filters when only the page changes', () => {
    expect(goToPage(onPage3, 4)).toMatchObject({ page: 4, category: ['art'] })
  })

  it('toggles a category off', () => {
    expect(toggleCategory(onPage3, 'art').category).toEqual([])
  })

  it('detects active filters', () => {
    expect(hasActiveFilters(parse({}))).toBe(false)
    expect(hasActiveFilters(onPage3)).toBe(true)
  })
})

describe('toCatalogListParams', () => {
  it('omits empty values', () => {
    expect(toCatalogListParams(parse({}))).toEqual({ sort: 'featured', page: 1, pageSize: 12 })
  })

  it('maps URL state to API params', () => {
    const params = toCatalogListParams(
      parse({ q: 'ape', category: ['art'], available: true, priceMax: '3' }),
    )
    expect(params).toEqual({
      q: 'ape',
      category: ['art'],
      onlyAvailable: true,
      priceMax: '3',
      sort: 'featured',
      page: 1,
      pageSize: 12,
    })
  })
})
