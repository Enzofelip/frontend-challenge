import type { Page } from '@playwright/test'
import { expect, test } from '../fixtures/mock'

/**
 * Visual regression with deterministic data (default scenario = fixed seed).
 * Cart and checkout baselines are added with their slices.
 */

async function settle(page: Page) {
  // Full-page screenshots include below-the-fold cards: load lazy images now.
  await page.evaluate(async () => {
    document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((image) => {
      image.loading = 'eager'
    })
    await document.fonts.ready
  })
  await page.waitForFunction(() => Array.from(document.images).every((image) => image.complete))
}

const dynamicParts = (page: Page) => [
  page.getByTestId('realtime-status'),
  page.getByRole('button', { name: 'Mocks' }),
]

test('home', async ({ page, mock }) => {
  await mock.open('/')
  await expect(page.getByTestId('catalog-grid').getByTestId('nft-card')).toHaveCount(12)
  await settle(page)
  await expect(page).toHaveScreenshot('home.png', { fullPage: true, mask: dynamicParts(page) })
})

test('nft detail', async ({ page, mock }) => {
  await mock.open('/nfts/nft-003')
  await expect(page.getByTestId('nft-detail')).toBeVisible()
  await settle(page)
  await expect(page).toHaveScreenshot('nft-detail.png', {
    fullPage: true,
    mask: dynamicParts(page),
  })
})
