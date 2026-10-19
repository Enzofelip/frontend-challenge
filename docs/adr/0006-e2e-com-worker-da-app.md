# ADR-0006 — E2E usa o worker da própria app + `/__mock/*`

**Status:** aceito · 2026-10-14

## Contexto

Os testes de REST precisam passar pelos handlers MSW e os de tempo real pelo `socket.io-client`. Opções:

1. `@msw/playwright`, com handlers rodando no processo do teste. A versão atual (0.7) exige `msw >= 3`, incompatível com o [ADR-0001](0001-msw2-socketio-binding.md).
2. O mesmo service worker do build de demo, controlado por HTTP.

## Decisão

Opção 2:

- O Playwright roda contra `pnpm build && pnpm preview`, o mesmo bundle publicado.
- O fixture `mock` (`e2e/fixtures/mock.ts`) seleciona cenários (`?scenario=`) e aciona o backend simulado via `fetch('/__mock/…')` de dentro da página.
- Mudanças de preço e estoque passam por `db.write` + `hub.publish` e chegam à UI pelo socket.

## Consequências

- Um caminho só para dev, demo e testes. O teste observa a UI, e nada é injetado no cache ou nos componentes.
- O isolamento vem de um contexto novo por teste (`localStorage` limpo, logo estado do mock limpo) mais o reset explícito por cenário.
- Sobrescrever um handler específico por teste exige criar um cenário. Isso é desejável, porque os cenários ficam documentados e reutilizáveis na demo.
