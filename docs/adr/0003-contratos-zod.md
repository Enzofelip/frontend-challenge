# ADR-0003 — Contratos zod como published language

**Status:** aceito · 2026-10-14

## Contexto

O desafio exige "contratos tipados entre transporte, estado e interface", e mocks que reutilizem contratos entre dev, demo e testes.

## Decisão

- `src/contracts/*.ts` define schemas zod para requisições, respostas, erros e eventos, e exporta os tipos inferidos.
- O cliente valida toda resposta na entrada (`apiRequest`). Uma falha vira `ApiError('CONTRACT_VIOLATION')`.
- O mock serializa toda resposta pelo mesmo schema (`contractJson`). Um mock fora do contrato falha no próprio handler.
- `contracts/` só depende de `shared/kernel` (EthAmount, ids). Nenhum dos lados importa o outro.

## Consequências

- Tipos derivados de uma única fonte, e drift detectado em runtime nos dois lados.
- Custo de bundle do zod no cliente (aceito; avaliar `zod/mini` se a performance exigir).
