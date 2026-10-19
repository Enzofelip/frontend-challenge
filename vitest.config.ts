import path from 'node:path'
import { defineConfig } from 'vitest/config'

// Unit tests cover pure domain modules (colocated *.test.ts next to the source).
// Anything that needs a browser, the router or the network is covered by Playwright.
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
