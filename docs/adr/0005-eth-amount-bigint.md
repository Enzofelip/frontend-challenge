# ADR-0005 — `EthAmount` sobre BigInt

**Status:** aceito · 2026-10-14

## Contexto

Valores em ETH devem trafegar como strings decimais e manter precisão em cálculos e apresentação. `0.1 + 0.2` em float dá `0.30000000000000004`.

## Decisão

Módulo próprio `src/shared/kernel/eth-amount.ts`:

- converte a string para wei (`bigint`, 18 casas), opera e devolve a string canônica;
- tem uma interface pequena: `parse`, `add`, `sub`, `mul(qty)`, `percent(bps)`, `compare`, `min`, `format`;
- tipo `EthDecimal` com brand, e `ethDecimalSchema` para os contratos.

## Consequências

- Nenhuma dependência extra e precisão exata. Arredondamento só na exibição (`format`).
- Percentuais em basis points (inteiros) evitam frações binárias.
