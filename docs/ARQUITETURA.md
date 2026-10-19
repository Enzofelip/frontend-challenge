# Arquitetura estrutural

Como o código está organizado e por quê. As políticas de runtime (sessão, cache, reconciliação) estão em [`../ARCHITECTURE.md`](../ARCHITECTURE.md), o domínio em [`DOMINIOS.md`](DOMINIOS.md) e as regras do dia a dia em [`GUIDELINES.md`](GUIDELINES.md).

Vocabulário (da skill _codebase-design_):

- **módulo**: qualquer coisa com interface e implementação;
- **interface**: tudo que o chamador precisa saber;
- **profundidade**: muito comportamento por unidade de interface;
- **seam**: onde a interface vive;
- **adapter**: o que satisfaz a interface num seam.

## Camadas

```
            ┌──────────────────────────── app/ (composition root) ────────────────────────────┐
            │ main.tsx → mock-server (import dinâmico) ∥ render.tsx → providers, router, query │
            └──────────────────────────────────────┬──────────────────────────────────────────┘
                                                   ▼
                                    routes/  (rotas finas + UI de uso único em "-pastas")
                                                   ▼
                     modules/<contexto>/index.ts  (interface pública de cada bounded context)
                             ▼                                         ▼
                  contracts/ (published language)          shared/{http, realtime, ui, a11y, lib}
                             ▼                                         ▼
                                       shared/kernel (EthAmount, ids, quantity)

            mock-server/  ──▶ contracts/, shared/kernel        (o app nunca importa estaticamente)
```

Regras verificadas pelo lint (`eslint.config.js`, [ADR-0007](adr/0007-regras-de-dependencia-no-lint.md)):

- `routes` não importa `app` nem `mock-server`, e só usa módulos pelo `index.ts`.
- `shared` não conhece `modules`, `routes`, `app` nem `mock-server`.
- `contracts` e `mock-server` só usam `shared/kernel`.
- Cada contexto só depende dos contextos listados em `CONTEXT_MAP` (o mapa de contexto do DDD).
- Imports relativos que saem da pasta de topo são proibidos (use `@/`).

## Anatomia de um bounded context

```
modules/cart/
├── index.ts            ← interface: o que rotas e outros contextos podem usar
├── api.ts              ← adapter de transporte: axios via apiRequest(schema, …)
├── queries.ts          ← fábrica de query keys + queryOptions
├── realtime.ts         ← reações a eventos (defineEventHandler)
├── domain/             ← regras puras (sem React/axios) + *.test.ts ao lado
└── <feature>/          ← caso de uso: componente + hook + skeleton (+ teste)
    ├── cart-line.tsx
    ├── use-update-quantity.ts
    └── cart-line.skeleton.tsx
```

Uma rota compõe vários contextos. O detalhe do NFT, por exemplo, usa `catalog` (dados), `favorites` (toggle) e `cart` (adicionar). Por isso a composição fica na rota e os contextos não se importam horizontalmente sem estar no mapa.

## Seams e adapters

| Seam                                        | Adapters                                                     | Por quê                                                                                                               |
| ------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| **Rede HTTP**                               | axios → backend real · axios → MSW (dev/demo/testes)         | Os dois adapters existem de fato, então não há "repository ports" no cliente ([ADR-0002](adr/0002-rede-como-seam.md)) |
| **Rede WebSocket**                          | socket.io-client → servidor real · → MSW + socket.io-binding | Idem                                                                                                                  |
| **Persistência do mock** (`StorageAdapter`) | `localStorageAdapter` (browser) · `memoryAdapter` (Vitest)   | Dois adapters reais                                                                                                   |
| **Hooks do HTTP** (`configureHttp`)         | Injetados por `app/`                                         | Evita que `shared/http` dependa de `identity`                                                                         |

Seams que **não** criamos de propósito: relógio (o Playwright controla `Date`/timers via `page.clock`) e storage do token (só um adapter).

## Módulos profundos

| Módulo                                    | Interface                                                                                        | O que esconde                                                                                                                               |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `shared/kernel/eth-amount.ts`             | `parse`, `add`, `sub`, `mul`, `percent`, `compare`, `min`, `format` + `ethDecimalSchema`         | wei/BigInt, canonicalização, arredondamento de exibição                                                                                     |
| `modules/catalog/domain/catalog-query.ts` | `catalogSearchSchema`, `applyCatalogChange`, `toggleCategory`, `goToPage`, `toCatalogListParams` | fallback campo a campo de URL inválida, ordem canônica, "filtro muda → página 1", mapeamento para a API                                     |
| `shared/http/client.ts`                   | `apiRequest(schema, config)`, `configureHttp`                                                    | axios, auth, serialização de arrays, normalização de erros em `ApiError`, validação de contrato                                             |
| `shared/realtime/realtime-client.ts`      | `connect(identity)`, `disconnect()`, `status`, `defineEventHandler`                              | import tardio do socket.io, validação do envelope, isolamento por sessão, dedupe/ordem (`EventLedger`), fan-out, reconciliação na reconexão |
| `mock-server/db/mock-db.ts`               | `read`, `write`, `reset`, `scenario`                                                             | snapshot transacional, persistência, versionamento de schema, seeds                                                                         |
| `mock-server/realtime/hub.ts`             | `publish`, `replay`, `dropAll`                                                                   | protocolo Socket.IO via binding, roteamento por usuário, heartbeat, log de eventos                                                          |

Planejados: `checkoutMachine` (estados do checkout, terminais não regridem) e `diffQuote` (mudanças entre cotações).

## Sequência de boot

1. `main.tsx` inicia **em paralelo** o import do chunk do app (`render.tsx`) e o `startMockServer()` (se `VITE_API_MOCKING=enabled`).
2. `startMockServer` cria o runtime (db + rede + hub), aplica `?scenario=` se houver (e remove o parâmetro da URL) e registra o service worker.
3. Só então `renderApp` cria o `QueryClient`, o router e o `RealtimeClient`, e configura os hooks do HTTP.
4. O socket.io-client é importado **na primeira conexão**. O engine.io captura `globalThis.WebSocket` ao ser avaliado, então precisa vir depois do patch do MSW. Isso também o tira do caminho crítico.

## Testes

| Nível         | Ferramenta                    | Onde                          | O que cobre                                                                    |
| ------------- | ----------------------------- | ----------------------------- | ------------------------------------------------------------------------------ |
| Domínio puro  | Vitest                        | `*.test.ts` ao lado do código | `EthAmount`, `CatalogQuery`, `EventLedger`, serviço do catálogo do mock        |
| Ponta a ponta | Playwright                    | `e2e/specs`                   | fluxos reais contra o build com MSW, em Chromium desktop (1440) e mobile (390) |
| Visual        | Playwright `toHaveScreenshot` | `e2e/visual`                  | baselines versionadas por projeto e plataforma                                 |

Os testes E2E controlam o backend pelo fixture `mock` (`e2e/fixtures/mock.ts`), que chama `/__mock/*` de dentro da página. Os eventos chegam à UI pelo socket.io-client ([ADR-0006](adr/0006-e2e-com-worker-da-app.md)).

## ADRs

| #                                                 | Decisão                                                                 |
| ------------------------------------------------- | ----------------------------------------------------------------------- |
| [0001](adr/0001-msw2-socketio-binding.md)         | MSW 2 + `@mswjs/socket.io-binding` 0.2, path `/realtime/`, só WebSocket |
| [0002](adr/0002-rede-como-seam.md)                | A rede é o único seam de dados (sem repository ports)                   |
| [0003](adr/0003-contratos-zod.md)                 | Contratos zod como published language                                   |
| [0004](adr/0004-sessao-bearer-localstorage.md)    | Sessão bearer em `localStorage` no ambiente simulado                    |
| [0005](adr/0005-eth-amount-bigint.md)             | `EthAmount` sobre BigInt                                                |
| [0006](adr/0006-e2e-com-worker-da-app.md)         | E2E usa o worker da própria app + `/__mock/*`                           |
| [0007](adr/0007-regras-de-dependencia-no-lint.md) | Regras de dependência com `no-restricted-imports`                       |
