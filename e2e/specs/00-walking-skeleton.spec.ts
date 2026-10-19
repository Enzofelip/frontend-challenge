import { expect, test } from '../fixtures/mock'

/**
 * Walking skeleton: proves every layer is wired end to end
 * (Router search state → Query → Axios → MSW REST, and MSW Socket.IO →
 * socket.io-client → realtime ledger → Query cache → UI).
 * The full suites (01–12) are added with each slice.
 */

test.describe('walking skeleton', () => {
  test('catalog loads through the mocked REST API', async ({ page, mock }) => {
    await mock.open('/')
    await expect(page.getByTestId('catalog-grid').getByTestId('nft-card')).toHaveCount(12)
    await expect(page.getByTestId('catalog-summary')).toHaveText('64 results')
  })

  test('search lives in the URL, resets pagination and survives history navigation', async ({
    page,
    mock,
  }) => {
    await mock.open('/?page=2')
    await expect(page.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')

    await page.getByLabel('Search').fill('galaxy')
    await expect(page).toHaveURL(/q=galaxy/)
    await expect(page).not.toHaveURL(/page=/)

    await page.getByRole('button', { name: 'Art', exact: true }).click()
    await expect(page).toHaveURL(/category=/)
    const cards = page.getByTestId('catalog-grid').getByTestId('nft-card')
    await expect(cards.first()).toBeVisible()

    await page.goBack()
    await expect(page).not.toHaveURL(/category=/)
    await expect(page.getByLabel('Search')).toHaveValue('galaxy')

    await page.reload()
    await expect(page.getByLabel('Search')).toHaveValue('galaxy')
  })

  test('nft.updated reaches the card through socket.io and is applied once', async ({
    page,
    mock,
  }) => {
    await mock.open('/?q=Distant')
    await mock.waitForRealtime()
    const card = page.locator('[data-testid="catalog-grid"] [data-nft-id="nft-001"]')
    await expect(card).toBeVisible()

    const event = await mock.updateNft('nft-001', [{ id: 'nft-001-standard', price: '0.123' }])
    await expect(card.getByTestId('nft-price')).toHaveText('0.123 ETH')

    // An older event replayed after a newer one must not regress the UI.
    await mock.updateNft('nft-001', [{ id: 'nft-001-standard', price: '0.456' }])
    await expect(card.getByTestId('nft-price')).toHaveText('0.456 ETH')
    await mock.replayEvent(event.id)
    await page.waitForTimeout(300)
    await expect(card.getByTestId('nft-price')).toHaveText('0.456 ETH')
  })

  test('reconnects after the server drops the socket', async ({ mock }) => {
    await mock.open('/')
    await mock.waitForRealtime()
    await mock.dropRealtime()
    await mock.waitForRealtime()
  })

  test('unknown NFT renders a not-found page', async ({ page, mock }) => {
    await mock.open('/nfts/does-not-exist')
    await expect(page.getByRole('heading', { name: 'NFT not found' })).toBeVisible()
  })

  test('private routes redirect visitors to login with a return path', async ({ page, mock }) => {
    await mock.open('/checkout')
    await expect(page).toHaveURL(/\/login\?redirect=%2Fcheckout/)
  })
})
