import { NFT_CATEGORIES } from '@/contracts/catalog'
import { EthAmount, type EthDecimal } from '@/shared/kernel'
import type { CreatorRecord, EditionRecord, NftRecord } from '../db/state'
import { createPrng } from '../lib/prng'

/**
 * Deterministic catalog: 64 NFTs across 8 categories and 12 creators, with a
 * spread of prices, 1–3 editions each, some sold out. Enough variety for
 * search, combined filters, every sort and 6 pages at 12 per page.
 */
export const NFT_COUNT = 64
const ARTWORKS = 16
const BASE_DATE = Date.UTC(2026, 0, 1)
const DAY_MS = 86_400_000

const CREATOR_NAMES = [
  'Animakid',
  'Keepitreal',
  'Nebula Kid',
  'Moon Dancer',
  'Ghiblier',
  'Robotica',
  'Shroomie',
  'Spaceone',
  'Pixel Weaver',
  'Neon Monk',
  'Glass Tiger',
  'Orbit Lane',
] as const

const ADJECTIVES = [
  'Distant',
  'Magic',
  'Cosmic',
  'Silent',
  'Golden',
  'Neon',
  'Liquid',
  'Hidden',
  'Electric',
  'Velvet',
  'Crystal',
  'Wandering',
  'Lucid',
  'Solar',
  'Frozen',
  'Hollow',
] as const

const NOUNS = [
  'Galaxy',
  'Mushroom',
  'Garden',
  'Dreams',
  'Robots',
  'Tides',
  'Echoes',
  'Horizon',
] as const

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

/** Integer milli-ETH → decimal string, so fixtures never go through floats. */
const fromMilliEth = (milli: number) =>
  EthAmount.parse(`${Math.floor(milli / 1000)}.${pad(milli % 1000, 3)}`)

export function generateCreators(): Record<string, CreatorRecord> {
  return Object.fromEntries(
    CREATOR_NAMES.map((name, index) => {
      const id = `creator-${pad(index + 1)}`
      return [
        id,
        {
          id,
          name,
          avatar: {
            src: `/images/creators/creator-${pad(index + 1)}.svg`,
            alt: name,
            width: 120,
            height: 120,
          },
        },
      ]
    }),
  )
}

function generateEditions(
  nftId: string,
  index: number,
  basePrice: EthDecimal,
  rand: () => number,
): Array<EditionRecord> {
  const allSoldOut = index % 9 === 4
  const limitedSoldOut = index % 5 === 2
  const editionCount = 1 + (index % 3)

  const standardSupply = 10 + Math.floor(rand() * 91)
  const editions: Array<EditionRecord> = [
    {
      id: `${nftId}-standard`,
      name: 'Standard',
      price: basePrice,
      supply: standardSupply,
      available: allSoldOut ? 0 : Math.max(1, Math.floor(standardSupply * (0.2 + rand() * 0.8))),
      maxPerOrder: 5,
    },
  ]
  if (editionCount >= 2) {
    const supply = 3 + Math.floor(rand() * 8)
    editions.push({
      id: `${nftId}-limited`,
      name: 'Limited',
      price: EthAmount.percent(basePrice, 25_000),
      supply,
      available: allSoldOut || limitedSoldOut ? 0 : 1 + Math.floor(rand() * supply),
      maxPerOrder: 2,
    })
  }
  if (editionCount >= 3) {
    editions.push({
      id: `${nftId}-unique`,
      name: 'Unique',
      price: EthAmount.mul(basePrice, 10),
      supply: 1,
      available: allSoldOut ? 0 : 1,
      maxPerOrder: 1,
    })
  }
  return editions
}

export function generateNfts(seed: number): Record<string, NftRecord> {
  const prng = createPrng(seed)
  const creatorIds = CREATOR_NAMES.map((_, index) => `creator-${pad(index + 1)}`)
  const records: Array<NftRecord> = []

  for (let index = 0; index < NFT_COUNT; index++) {
    const id = `nft-${pad(index + 1, 3)}`
    // (index % 16, index / 16) pairs are unique, so names are unique.
    const adjective = ADJECTIVES[index % ADJECTIVES.length]!
    const noun =
      NOUNS[((index % ADJECTIVES.length) + Math.floor(index / ADJECTIVES.length)) % NOUNS.length]!
    const name = `${adjective} ${noun}`
    const category = NFT_CATEGORIES[index % NFT_CATEGORIES.length]!
    const artwork = (index % ARTWORKS) + 1
    const nextArtwork = ((index + 5) % ARTWORKS) + 1
    const basePrice = fromMilliEth(prng.int(50, 4_950))

    records.push({
      id,
      name,
      description: `${name} is a ${category.replace('-', ' ')} piece minted as part of a limited drop. Each edition is a verifiable, transferable token of the original work.`,
      category,
      creatorId: creatorIds[(index * 5) % creatorIds.length]!,
      image: {
        src: `/images/nfts/nft-${pad(artwork)}.svg`,
        alt: `${name} artwork`,
        width: 800,
        height: 800,
      },
      gallery: [
        {
          src: `/images/nfts/nft-${pad(artwork)}.svg`,
          alt: `${name} artwork`,
          width: 800,
          height: 800,
        },
        {
          src: `/images/nfts/nft-${pad(nextArtwork)}.svg`,
          alt: `${name} artwork, alternate view`,
          width: 800,
          height: 800,
        },
      ],
      tags: [category, adjective.toLowerCase()],
      mintedAt: new Date(BASE_DATE + index * DAY_MS).toISOString(),
      featuredRank: index < 6 ? index + 1 : null,
      editions: generateEditions(id, index, basePrice, prng.next),
      version: 1,
    })
  }

  return Object.fromEntries(records.map((record) => [record.id, record]))
}
