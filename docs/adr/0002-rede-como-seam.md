# ADR-0002 — A rede é o único seam de dados

**Status:** aceito · 2026-10-14

## Contexto

O desafio proíbe respostas fictícias ou caminhos alternativos em componentes, hooks e no cliente Axios, e exige que os mocks fiquem na camada de rede. Uma arquitetura "ports & adapters" clássica criaria interfaces de repositório no cliente com um adapter HTTP e um adapter em memória.

## Decisão

Não criar ports/repositórios no cliente. O seam fica na rede:

- adapter de produção: axios / socket.io-client contra um backend real;
- adapter de dev/demo/teste: os mesmos clientes contra o MSW.

O código do app tem um único caminho. Cada contexto tem um `api.ts` fino que chama `apiRequest(schema, config)`.

## Consequências

- Um adapter em código seria só um seam hipotético. Aqui existem dois adapters reais, ambos fora do código do app.
- Testes de comportamento exercitam o caminho real (Playwright + MSW). Testes unitários cobrem regras puras (`domain/`).
- O backend simulado tem seu próprio modelo (`mock-server/db`) e suas regras (`service.ts`), como um backend de verdade teria.
