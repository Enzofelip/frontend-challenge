# ADR-0007 — Regras de dependência com `no-restricted-imports`

**Status:** aceito · 2026-10-14

## Contexto

O plano previa `eslint-plugin-boundaries` para garantir camadas, interface pública dos módulos e mapa de contexto. A v7 do plugin trocou a API (policies/selectors), e a documentação estava inconsistente entre páginas (`rules` vs `policies`, `entry-point` depreciado).

## Decisão

Gerar as regras com o `no-restricted-imports` nativo do ESLint, em `eslint.config.js`:

- um bloco por camada (`routes`, `shared`, `contracts`, `mock-server`);
- um bloco por contexto, derivado de `CONTEXT_MAP`;
- padrões para import profundo (`@/modules/*/**`) e para escape relativo entre pastas de topo.

## Consequências

- Nenhuma dependência extra e comportamento previsível. As mensagens de erro explicam a regra.
- Testado com arquivos-sonda: `catalog → cart`, import profundo, `shared → modules` e escape relativo são bloqueados; `checkout → cart/pricing` é permitido.
- Intra-módulo usa caminhos relativos (o lint não restringe dentro da mesma pasta).
