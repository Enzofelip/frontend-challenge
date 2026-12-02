# AGENTS.md - Contexto persistente

NFT Marketplace (React + TypeScript). Bounded contexts in `src/modules/*`, a simulated backend in `src/mock-server` (MSW REST + Socket.IO), and E2E tests in `e2e/`.

Read before changing code:

- `docs/GUIDELINES.md`: colocation, import rules, data and UI conventions, slice checklist.
- `docs/DOMINIOS.md`: bounded contexts, context map and glossary. Use these terms in code.
- `docs/ARQUITETURA.md`: layers, module anatomy, seams, boot order, ADR index.
- `ARCHITECTURE.md`: runtime policies (session, cache, realtime reconciliation) and slice status.

Hard rules (enforced by `pnpm lint`):

- Import another context only through `@/modules/<ctx>` (its `index.ts`). Allowed context dependencies are listed in `CONTEXT_MAP` in `eslint.config.js`.
- `shared/` and `contracts/` never import modules. App code never imports `mock-server/`, except `src/app/` through a dynamic import.
- No fake data or business shortcuts in components, hooks or the HTTP client. Mocks live only in `src/mock-server`.
- ETH values are decimal strings. Do arithmetic with `EthAmount`, never floats.

Before finishing: `pnpm typecheck && pnpm lint && pnpm test:unit && pnpm test:e2e`.
