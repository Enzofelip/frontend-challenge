# Spec: home-catalog

Fatia 3 de 4 da home. Depende de `home-tokens-layout`. É a fatia com mais regra de negócio e a única que muda contrato e mock-server.

## Objetivo

Reconstruir a seção de catálogo (`#catalogo`) conforme o PNG:
- barra lateral com "Coleções" (categorias com contagem), "Faixa de preço" com slider e "Aplicar", e "Rede";
- abas "Todos os NFTs / Novos lançamentos / Em alta";
- "Ordenar por";
- grade de cards e paginação numérica.

O comportamento existente se mantém: a `CatalogQuery` vive na URL, sobrevive a refresh e ao histórico, e qualquer mudança de filtro volta para a página 1.

## Regras de negócio

1. **Categorias alinhadas ao design.** `NFT_CATEGORIES` (`src/contracts/catalog.ts`) passa a ser:
   - `digital-art` (Arte digital), `photography` (Fotografia), `music` (Música), `3d-art` (Arte 3D)
   - `collectibles` (Colecionáveis), `generative` (Generativa), `gaming` (Jogos), `memberships` (Assinaturas), `utility` (Utilidade)

   Os rótulos pt-BR vêm de um mapa na UI do catálogo, não do contrato. As fixtures (`src/mock-server/fixtures/catalog.ts`) são redistribuídas entre as 9 categorias. URL com categoria antiga é descartada pelo `.catch` existente.
2. **Contagem por categoria e limites de preço (facetas).**
   - `GET /nfts` passa a responder `facets: { categories: Record<NftCategory, number>, price: { min: EthDecimal, max: EthDecimal } }`.
   - A contagem de cada categoria considera todos os filtros ativos **exceto** a própria seleção de categorias (faceta clássica), para o usuário ver quantos itens ganharia ao marcar outra.
   - `price.min`/`price.max` refletem o catálogo filtrado sem a faixa de preço.
   - A regra fica em `resources/catalog/service.ts`, pura e com teste Vitest escrito primeiro.
   - O contrato é documentado em `docs/contracts/rest.md`.
3. **Coleções (lateral)**: lista de toggles (`aria-pressed`), com seleção múltipla em OR (reaproveita `toggleCategory`). Mostra a contagem como "(33)". Categoria com contagem 0 continua visível, só que atenuada e ainda operável.
4. **Faixa de preço**:
   - Slider de dois polegares (shadcn `slider`, sobre o `radix-ui` já instalado, sem dependência nova), com limites vindos de `facets.price`.
   - Texto "Preço: 0,02 – 12,30 ETH" via `EthAmount.format`. O design usa vírgula; o formato decimal final está nas pendências.
   - "Aplicar" grava `priceMin`/`priceMax` na URL e volta para a página 1. Mover o slider sem aplicar não dispara consulta.
   - Valores em string decimal, nunca float (ADR-0005). A conversão dos passos do slider usa `EthAmount`.
5. **Rede**: não existe no domínio, e todos os preços são ETH. Mostra:
   - "Ethereum" marcado e desabilitado, com a explicação "Todas as obras são negociadas em ETH";
   - "Polygon" e "Solana" desabilitados, com "Em breve";
   - nenhuma contagem.
   O desvio fica registrado no `ARCHITECTURE.md`.
6. **Abas**: são atalhos de `sort`, sem campo novo na `CatalogQuery`:
   - "Todos os NFTs" → `sort=featured` (padrão, omitido da URL);
   - "Novos lançamentos" → `sort=newest`;
   - "Em alta" → `sort=featured`, mas **só os Destaques** — **pendente**, ver abaixo.
   Implementação como `role="tablist"`; a aba ativa reflete a URL.
7. **Ordenar por**: shadcn `select` (radix), com as opções:
   - "Listados recentemente" (`newest`), "Em destaque" (`featured`)
   - "Menor preço" (`price-asc`), "Maior preço" (`price-desc`), "Nome A–Z" (`name-asc`)

   Aba e "Ordenar por" escrevem o mesmo `sort`, então trocar um atualiza o outro.
8. **Busca**: continua existindo, com debounce de 300 ms, `replace` e rótulo "Buscar". Fica no topo da área da grade (o PNG não mostra o campo; o ícone de busca do header leva até ele).
9. **Paginação**:
   - `CATALOG_PAGE_SIZE` passa de 12 para **9** (grade 3×3 do design); são 64 NFTs, portanto 8 páginas.
   - Botões numerados (`<Link>` reais, `aria-current="page"`, `aria-label="Página N"`), mais "Próxima".
   - Com muitas páginas: 1 … atual±1 … última.
10. **Card** (`modules/catalog/nft-card`):
    - Imagem quadrada com moldura, nome e "Preço a partir de" em laranja.
    - Esgotado (`available = 0`) com selo textual "Esgotado", não só cor.
    - Os test ids existentes ficam.
11. **Tempo real**: sem mudança, o `nft.updated` já atualiza a lista. As facetas **não** são recalculadas por evento; elas reconciliam no próximo refetch (`realtimeQueryMeta`).
12. **Card "NFT em destaque / Oferta limitada"** abaixo da lateral: é coberto em `home-sections`.

## Casos de borda

- `empty-catalog`: estado vazio "Nenhum NFT encontrado", com "Limpar filtros" quando houver filtro ativo. Contagens todas 0 e slider desabilitado.
- Filtros sem resultado: estado vazio com "Limpar filtros". As facetas continuam mostrando o que dá para alcançar.
- `priceMin > priceMax` na URL: normalizar (trocar os valores) ou descartar — **pendente**, recomendo trocar.
- Página acima do total (ex.: `?page=20`): mostrar "Página inexistente" com link para a página 1, sem redirecionar em silêncio.
- `out-of-order` / `variable-latency`: só a resposta da consulta mais recente aparece (o cancelamento por `signal` já existe).
- `flaky-catalog` / `server-errors`: erro com "Tentar novamente"; a lateral mantém as últimas facetas conhecidas.
- `slow-network`: skeletons com shimmer na grade (9 cards) e na lateral, com `aria-busy`.
- Mobile 390 px: a lateral vira botão "Filtros (N)" que abre um `sheet`; grade de 2 colunas; abas com rolagem horizontal.

## Critérios de aceite

- [ ] Unit (TDD) em `service.test.ts`: facetas excluem a própria dimensão, limites de preço sem a faixa, categorias novas.
- [ ] Unit (TDD) em `catalog-query.test.ts`: aba ↔ sort, `applyCatalogChange` com faixa de preço, page size 9.
- [ ] Contrato `facets` em `src/contracts/catalog.ts` e em `docs/contracts/rest.md`.
- [ ] E2E `e2e/specs/01-catalog-search.spec.ts` (suíte 1 do desafio): busca + categorias combinadas + faixa de preço + ordenação + paginação, restaurados por back/forward e refresh.
- [ ] O `00-walking-skeleton` passa a esperar 9 cards e as categorias/copy novas. É mudança de requisito, registrada no commit.
- [ ] Regressão visual da home revisada antes/depois.
- [ ] Desvios no `ARCHITECTURE.md`: Rede, abas como atalho de sort, campo de busca fora do PNG.
- [ ] Checks completos verdes.

## Decisões pendentes (preciso da sua resposta antes de implementar)

1. **"Em alta"**: o domínio não tem "tendência". Proposta: filtrar só os Destaques (`featuredRank != null`), com um parâmetro novo `featured=true` em `GET /nfts`. A alternativa é tirar a aba e registrar o desvio.
2. **Segundo preço em cinza no card** ("1.99 ETH 2.29 ETH"): é preço riscado (desconto), que não existe no domínio, ou faixa entre edições (mín–máx)? Proposta: faixa entre edições, adicionando `priceTo` ao `NftSummary`.
3. **Formato decimal**: o PNG usa ponto nos cards ("1.19 ETH") e vírgula no filtro ("0,02"). Proposta: ponto em tudo, como já faz o `EthAmount.format`.
4. **`priceMin > priceMax`**: trocar os valores (recomendado) ou descartar?
