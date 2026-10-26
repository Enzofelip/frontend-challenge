# Spec: home-hero

Fatia 2 de 4 da home. Depende de `home-tokens-layout`.

## Objetivo

Hero "Bem-vindo à Kurio / SEJA DONO DO FUTURO DA ARTE DIGITAL". À esquerda, a copy e o CTA "EXPLORAR"; à direita, um carrossel com os **Destaques** (`highlights`), com indicadores em pontos. É o elemento de LCP da home, então precisa levar a Performance mobile de 89 para ≥ 90.

## Regras de negócio

1. **Fonte dos slides**: `catalogQueries.highlights()` (`GET /nfts/highlights`), os Destaques com `featuredRank` de 1 a 3, em ordem de rank. Não há dado fixo em componente.
2. **Slide**: imagem do NFT (`image.src/alt/width/height`) e link para `/nfts/$nftId`. Nome e "Preço a partir de" (`priceFrom` via `EthAmount.format`) aparecem como legenda acessível; visualmente, só o que o PNG mostra.
3. **Carrossel**:
   - Pontos (`role="tablist"` / `tab`, `aria-label="Destaque N de M"`) e setas de teclado ←/→ quando o foco está nos pontos.
   - Autoplay a cada 6 s, só se `prefers-reduced-motion: no-preference`. Pausa com hover, foco ou aba oculta (`visibilitychange`). Botão de pausar/retomar acessível (WCAG 2.2.2).
   - Transição de fade/slide em CSS, sem Three.js nem dependência nova.
4. **CTA "EXPLORAR"**: rola até o catálogo (`#catalogo`) e dá foco ao título da seção. A `CatalogQuery` não muda.
5. **Copy** fixa da rota em `src/routes/-home/hero-section.tsx`. É texto editorial, não dado de domínio.
6. **Tempo real**: os slides leem o cache de `highlights`, que o `catalogRealtimeHandlers` já atualiza com `nft.updated`. O preço da legenda muda sem recarregar.
7. **Performance (LCP)**:
   - A imagem do 1º slide usa `fetchpriority="high"`, `loading="eager"` e `width`/`height` explícitos.
   - O loader de `/` já faz o prefetch dos `highlights`; adicionar `<link rel="preload" as="image">` para a imagem do 1º Destaque assim que o dado estiver disponível. A abordagem final (head do router ou outra) fica para o plano.
   - Slides 2+ com `loading="lazy"`.
   - Copy e CTA renderizam sem esperar dados (shell estático).

## Casos de borda

- `highlights` vazio (cenário `empty-catalog`): a copy e o CTA ficam; a área da imagem mostra um placeholder decorativo com as mesmas dimensões, sem pontos.
- Só 1 Destaque: sem pontos e sem autoplay.
- Erro (cenário `server-errors`): copy e CTA ficam; a imagem cai para o placeholder. Sem erro em tela, porque o catálogo abaixo já mostra o erro com retry.
- Rede lenta (`slow-network`): skeleton com shimmer e `aria-busy` na área da imagem, nas mesmas dimensões, sem layout shift (CLS ≈ 0).
- `nft.updated` fora de ordem (`out-of-order`): a regra de `version` existente ignora o evento antigo.
- Usuário navega pelos pontos com o autoplay ligado: o autoplay pausa até o foco sair.

## Critérios de aceite

- [ ] Hero bate com o PNG em 1440 px. Em 390 px, a imagem fica acima ou abaixo da copy (proposta) sem overflow horizontal.
- [ ] Carrossel operável só pelo teclado; leitor de tela anuncia "Destaque N de M".
- [ ] Com reduced-motion: sem autoplay e sem transição animada.
- [ ] E2E: `nft.updated` num Destaque atualiza a legenda do slide.
- [ ] E2E (suíte 12): skeleton visível no hero com `slow-network`.
- [ ] Lighthouse `/` mobile: Performance ≥ 90 e LCP < 2,5 s; desktop ≥ 90.
- [ ] Unit (TDD) para a lógica pura do carrossel (próximo/anterior circular, regra de autoplay), se for extraída para um hook.
- [ ] Checks completos verdes.

## Decisões assumidas (revisar)

- **Slides = Destaques de rank 1–3**; o rank 4 vai para o card "NFT em destaque" (ver `home-sections`).
- **Autoplay de 6 s.**
