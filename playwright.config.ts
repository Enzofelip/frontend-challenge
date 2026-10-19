import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const baseURL = `http://localhost:${PORT}`

const desktop = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } }
// Chromium with a phone viewport/touch (the challenge requires Chromium for both profiles).
const mobile = {
  ...devices['Pixel 7'],
  viewport: { width: 390, height: 844 },
  browserName: 'chromium' as const,
}

/**
 * E2E runs against the optimized build with the MSW simulation, exactly like
 * the deployed demo. Each test gets a fresh browser context, so mock state
 * (localStorage) and session start clean.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],
  snapshotPathTemplate:
    '{testDir}/__screenshots__/{projectName}/{testFilePath}/{arg}-{platform}{ext}',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide', maxDiffPixelRatio: 0.01 },
  },
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    serviceWorkers: 'allow',
  },
  projects: [
    { name: 'e2e-desktop', testDir: './e2e/specs', use: desktop },
    { name: 'e2e-mobile', testDir: './e2e/specs', use: mobile },
    { name: 'visual-desktop', testDir: './e2e/visual', use: desktop },
    { name: 'visual-mobile', testDir: './e2e/visual', use: mobile },
  ],
  webServer: {
    command: process.env.E2E_SKIP_BUILD ? 'pnpm preview' : 'pnpm build && pnpm preview',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
