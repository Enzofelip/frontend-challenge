/**
 * Lighthouse CI — mobile profile (Lighthouse defaults: Moto G Power
 * emulation, simulated slow 4G, 4x CPU slowdown).
 * Audits the optimized build (`pnpm build`) served by `vite preview`, with
 * the default MSW scenario — the same bundle that is deployed.
 */
const { URLS } = require('./urls.cjs')

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'pnpm preview',
      startServerReadyPattern: 'Local',
      url: URLS,
      numberOfRuns: 3,
      settings: {
        formFactor: 'mobile',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: 'reports/lighthouse/mobile',
      reportFilenamePattern: '%%PATHNAME%%-%%DATETIME%%.report.%%EXTENSION%%',
    },
  },
}
