# Guidelines

Regras de trabalho no código. O porquê das decisões está nos [ADRs](adr/) e em [`ARQUITETURA.md`](ARQUITETURA.md).

## Colocation

1. **Um consumidor → ao lado dele.** UI usada por uma rota só fica numa pasta com prefixo `-` dentro de `routes/` (o TanStack Router ignora essas pastas). Exemplos: `routes/-home/catalog-filters.tsx`, `routes/nfts/-detail/`.
2. **Dois usos no mesmo contexto → feature do módulo.** O código sobe para `modules/<ctx>/<feature>/` e é exportado pelo `index.ts`. Exemplo: `NftCard` (destaques + catálogo).
3. **Dois contextos, sem semântica de domínio → `shared/`.** Com semântica de domínio, vai para `contracts/` ou `shared/kernel`.
4. **Teste unitário ao lado do arquivo** (`foo.ts` + `foo.test.ts`). E2E e visual ficam em `e2e/`, porque atravessam contextos.
5. **Skeleton ao lado do componente** (`nft-card.tsx` + `nft-card.skeleton.tsx`), com as mesmas dimensões, para não gerar layout shift.

## Imports

- Dentro da mesma pasta de topo: caminho relativo (`./api`, `../domain/x`).
- Entre pastas de topo: alias `@/`.
- Outro contexto só pelo `index.ts` (`@/modules/cart`), nunca `@/modules/cart/api`.
- Contexto novo ou dependência nova entre contextos: atualizar `CONTEXT_MAP` em `eslint.config.js` **e** o mapa em [`DOMINIOS.md`](DOMINIOS.md).
- `pnpm lint` falha em qualquer violação.

## Nomes

- Arquivos em `kebab-case`. Componentes em `PascalCase`. Hooks com `use-` no arquivo e `use` no nome.
- Termos do glossário ([`DOMINIOS.md`](DOMINIOS.md)) em inglês no código e iguais em todo lugar: `Edition`, não `Variant`; `Quote`, não `Summary`.
- Query keys: fábrica `<ctx>Keys` em `queries.ts`. Dados privados começam com `['private', userId]`.

## Dados

- Toda chamada REST passa por `apiRequest(schema, config)` (ou `apiCommand`) em `modules/<ctx>/api.ts`, sempre repassando o `signal`.
- Componentes não chamam axios. Hooks não contêm dados fictícios. Mocks vivem só em `mock-server/`.
- Query que deve se reconciliar após reconexão do socket: `meta: realtimeQueryMeta`.
- Mutations invalidam as keys afetadas no `onSettled`. A atualização otimista guarda um snapshot no `onMutate` e faz rollback no `onError`.
- ETH: nunca `Number`/`parseFloat`. Use `EthAmount`.

## UI e acessibilidade

- Componentes shadcn ficam em `shared/ui` e são estilizados apenas com os tokens de `globals.css`.
  - O CLI do shadcn resolve mal os aliases com TypeScript 6 sem `baseUrl`. Após `shadcn add`, confira se os imports apontam para `@/shared/lib/utils` e se nenhum pacote estranho (`cn`, `next-themes`) foi adicionado.
- Todo controle tem rótulo (`<Label htmlFor>` ou `aria-label`). Estado não pode ser comunicado só por cor.
- Erros de campo são associados com `aria-describedby` / `aria-invalid`.
- Feedback de mutation e de tempo real usa `useAnnounce()` (aria-live) e/ou toast.
- Carregamento de dados mostra skeleton com shimmer e `aria-busy` no contêiner.
- Toda ação fora do escopo é desabilitada ou explica que não está disponível. Nunca simule sucesso.

## Mock server

- **Regra de negócio** em `resources/<ctx>/service.ts`, função pura sobre `MockState`, com teste Vitest.
- **Handler** em `resources/<ctx>/handlers.ts`:
  - usa `route(method, apiPaths.x, resolver)`, o que aplica latência e falhas do cenário;
  - responde com `contractJson(schema, body)` ou `apiError(status, code, message)`.
- **Mudança de estado que o cliente precisa saber em tempo real:** `db.write(...)` e depois `hub.publish(evento com version)`.
- **Cenário novo:** adicionar em `scenarios/scenarios.ts` (id, seed, latência, faults, `prepare`) e documentar no README.

## Checklist de uma fatia

1. Contratos em `src/contracts/<ctx>.ts` + `docs/contracts/rest.md` (e `events.md`, se houver evento).
2. Mock: serviço + handlers + testes + cenários de falha.
3. Módulo: `api.ts`, `queries.ts`, `domain/` (+ testes), features, `index.ts`.
4. Rotas: `validateSearch`, loader (`prefetchQuery`/`ensureQueryData`), skeleton, estados vazio/erro.
5. E2E em `e2e/specs/NN-<fluxo>.spec.ts` (desktop + mobile), usando o fixture `mock`.
6. Atualizar `ARCHITECTURE.md` (status das fatias, políticas, desvios) e o README (cenários, credenciais).
7. `pnpm typecheck && pnpm lint && pnpm test:unit && pnpm test:e2e`.
