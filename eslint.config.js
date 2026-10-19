import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/**
 * Architecture rules (see docs/GUIDELINES.md).
 *
 * Layers:   app → routes → modules → contracts → shared/kernel
 *                         modules → shared/{http,realtime,ui,a11y,lib}
 *           mock-server → contracts, shared/kernel   (never imported statically by the app)
 *
 * Inside a folder, import siblings with relative paths. Across top-level
 * folders, import through the `@/` alias, and only through a module's
 * `index.ts` (`@/modules/cart`, never `@/modules/cart/api`).
 */

/** Which bounded contexts each context may depend on (context map). */
const CONTEXT_MAP = {
  identity: [],
  catalog: [],
  favorites: ['identity'],
  cart: ['identity'],
  pricing: ['identity', 'cart'],
  wallets: ['identity'],
  collector: ['identity'],
  checkout: ['identity', 'cart', 'pricing', 'wallets'],
}
const CONTEXTS = Object.keys(CONTEXT_MAP)

const deepModuleImport = {
  group: ['@/modules/*/**'],
  message: 'Import a bounded context only through its public interface: `@/modules/<context>`.',
}
const relativeEscape = {
  regex: String.raw`^(\.\./)+(app|routes|modules|shared|contracts|mock-server)(/|$)`,
  message: 'Cross-folder imports must use the `@/` alias.',
}
const noApp = {
  group: ['@/app', '@/app/**'],
  message: '`app/` is the composition root; nothing imports it.',
}
const noRoutes = {
  group: ['@/routes', '@/routes/**'],
  message: 'Routes are leaves; move shared code to a module.',
}
const noMockServer = {
  group: ['@/mock-server', '@/mock-server/**'],
  message:
    'The app talks to mocks only through the network (MSW). Only app/ bootstraps it dynamically.',
}
const noModules = {
  group: ['@/modules', '@/modules/**'],
  message: 'This layer cannot depend on bounded contexts.',
}
const onlyKernelFromShared = {
  group: ['@/shared/**', '!@/shared/kernel', '!@/shared/kernel/**'],
  message: 'Only the shared kernel is allowed here.',
}

const restrict = (files, patterns) => ({
  files,
  rules: { 'no-restricted-imports': ['error', { patterns }] },
})

const architecture = [
  restrict(['src/routes/**'], [relativeEscape, deepModuleImport, noApp, noMockServer]),
  restrict(['src/shared/**'], [relativeEscape, noApp, noRoutes, noModules, noMockServer]),
  restrict(
    ['src/contracts/**'],
    [relativeEscape, noApp, noRoutes, noModules, noMockServer, onlyKernelFromShared],
  ),
  restrict(
    ['src/mock-server/**'],
    [relativeEscape, noApp, noRoutes, noModules, onlyKernelFromShared],
  ),
  ...CONTEXTS.map((context) => {
    const forbidden = CONTEXTS.filter(
      (other) => other !== context && !CONTEXT_MAP[context].includes(other),
    )
    return restrict(
      [`src/modules/${context}/**`],
      [
        relativeEscape,
        deepModuleImport,
        noApp,
        noRoutes,
        noMockServer,
        ...(forbidden.length
          ? [
              {
                group: forbidden.map((other) => `@/modules/${other}`),
                message: `'${context}' cannot depend on this context (see CONTEXT_MAP in eslint.config.js).`,
              },
            ]
          : []),
      ],
    )
  }),
]

export default defineConfig(
  {
    ignores: [
      'dist',
      'coverage',
      'playwright-report',
      'test-results',
      '.lighthouseci',
      'reports',
      'public/mockServiceWorker.js',
      'src/routeTree.gen.ts',
      '.agents',
      '.claude',
      '.windsurf',
    ],
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Route files export `Route` objects; shadcn primitives export variants.
    files: ['src/routes/**/*.tsx', 'src/shared/ui/**/*.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    files: ['*.config.{ts,js}', 'e2e/**/*.ts', 'lighthouse/**/*.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node },
  },
  {
    // Playwright fixtures receive a `use` callback that is not a React hook.
    files: ['e2e/**/*.ts'],
    rules: { 'react-hooks/rules-of-hooks': 'off' },
  },
  ...architecture,
)
