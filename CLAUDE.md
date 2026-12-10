# NFT Marketplace

Marketplace de NFTs (React + TypeScript) com backend simulado em `src/mock-server` (MSW REST + Socket.IO) e testes E2E em `e2e/`.

`AGENTS.md` traz as regras rígidas (imports entre contextos, mocks, `EthAmount`). Este arquivo define o fluxo de trabalho.

## Stack

- React 19, TypeScript, Vite, TanStack Router/Query, Tailwind + shadcn/ui, Zod
- Vitest (unit), Playwright (E2E), MSW 2 + Socket.IO (mock-server)
- pnpm 10, Node 24 (`.nvmrc`)

## Comandos

- Instalar: `pnpm install`
- Dev: `pnpm dev`
- Typecheck: `pnpm typecheck`
- Lint: `pnpm lint`
- Testes unit: `pnpm test:unit`
- Testes E2E: `pnpm test:e2e`
- Build: `pnpm build`

## Fluxo de trabalho (obrigatório)

1. Ler `AGENTS.md` e os docs relevantes antes de mexer em código: `docs/GUIDELINES.md`, `docs/DOMINIOS.md`, `docs/ARQUITETURA.md`, `ARCHITECTURE.md` e os ADRs em `docs/adr/`.
2. Tarefa não trivial: apresentar um plano e esperar aprovação (`/plan`).
3. Escrever o teste primeiro (TDD) quando houver regra de negócio.
4. Mudanças pequenas. Um commit = uma intenção.
5. Antes de finalizar: `pnpm typecheck && pnpm lint && pnpm test:unit && pnpm test:e2e`. Não declarar "pronto" sem rodar.

## Arquitetura e domínio

- Usar os termos de `docs/DOMINIOS.md` (linguagem ubíqua). Nunca inventar nomes de domínio.
- Decisões de arquitetura ficam em `docs/adr/` (template em `0000-template.md`). Não desfazer uma decisão sem um novo ADR.

## Regras

- NÃO instalar dependência nova sem justificar e pedir aprovação (verificar se o pacote existe).
- NÃO ler, imprimir ou commitar segredos (`.env*`).
- NÃO alterar testes só para fazê-los passar.
- NÃO refatorar código fora do escopo da tarefa.
- Se algo estiver ambíguo, perguntar em vez de assumir.

## Convenções

- Respostas e docs em português (pt-BR); código, identificadores e commits em inglês.
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- Formatação: Prettier (`pnpm format`).

# Glossário: NFT Marketplace

<!-- Fonte do negócio: docs/CHALLENGE.md. Todo termo precisa de uma frase de origem lá. -->

## Contexto 1: Catálogo (pasta: src/modules/catalog/)
- **NFT**: item vendido no marketplace, que o colecionador encontra na listagem por busca, filtros e ordenação e abre em um detalhe. _Origem (§5): "NFTs | Listagem com busca/filtros/ordenação/paginação e detalhe por identificador"._
- **Edição**: versão de um NFT que o colecionador escolhe no detalhe e sobre a qual a disponibilidade é controlada. _Origem (§3): "Detalhes do NFT | Galeria, informações, edição, quantidade, favoritos e compra" e "respeitando a disponibilidade por NFT e edição"._
- **Disponibilidade**: o que limita quantas unidades de um NFT ou edição ainda podem ser compradas; sem ela, a edição fica indisponível. _Origem (§3): "O detalhe deve suportar acesso direto, NFT inexistente, edição indisponível e limite de quantidade"._

## Contexto 2: Checkout (pasta: src/modules/checkout/)
- **Cotação**: resposta da API com subtotal, desconto, taxa de rede e total, que é a referência para finalizar o pedido. _Origem (§3): "A cotação da API é a referência para finalizar o pedido"; (§5): "Cotação | Validação de cupom, disponibilidade, descontos, taxas e total"._
- **Pedido**: compra enviada no pagamento, que fica pendente, confirmada ou recusada; confirmada e recusada são estados finais. _Origem (§3): "Representar pedido pendente, confirmado e recusado"; (§7): "Pedidos confirmados ou recusados são terminais"._
- **Recibo**: retrato do pedido confirmado, com itens, valores, taxas e transação, que não muda depois. _Origem (§3): "O recibo deve reproduzir o snapshot do pedido. Alterações posteriores no catálogo não podem modificar seus valores"._

## Palavra que muda de sentido entre os dois
- **Preço**: no contexto 1 é uma informação que pode mudar a qualquer momento, atualizada em tempo real; no contexto 2 é um compromisso: o valor da cotação que o colecionador confirma e, depois do pedido, o valor do recibo, que não muda mais. _Origem: (§7) "nft.updated | Atualizar preço e disponibilidade no catálogo, detalhe e carrinho"; (§3) "Alterações posteriores no catálogo não podem modificar seus valores"._

## Núcleo do meu projeto
Comprar NFT com segurança: o checkout nunca confirma com uma cotação desatualizada, nunca duplica um pedido em clique repetido ou timeout e entrega um recibo que não muda depois.
