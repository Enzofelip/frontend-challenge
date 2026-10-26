# Spec: home-tokens-layout

Fatia 1 de 4 da home (Figma "Início"). Ordem: **tokens-layout** → hero → catalog → sections.

Referência: `Início.png`, frame desktop de 1440 px (fornecido pela usuária). Não há frame mobile, então o layout em 390/768 é proposta nossa (ver "Decisões assumidas").

## Objetivo

Trocar os tokens provisórios e o layout global (header e footer) pela identidade **Kurio** do design: paleta marrom-escura com destaque laranja, tipografia monoespaçada e copy em pt-BR. As outras fatias da home e as demais telas herdam esse layout.

## Regras de negócio

1. **Tokens** ficam só em `src/app/styles/globals.css`, sem cores soltas em componentes:
   - Paleta amostrada do PNG (valores aproximados até termos os tokens do Figma):
     - `--background` ≈ `#140c08`
     - `--card` ≈ `#22160f`
     - `--primary` ≈ `#d9853b`
     - `--foreground` ≈ `#f3e6d3`
     - `--muted-foreground` ≈ `#a8927a`
     - `--border` ≈ `#3a2a1f`
   - Contraste mínimo AA (4.5:1 para texto normal) entre `foreground`/`muted-foreground` e `background`/`card`.
   - Tipografia: Space Mono (já self-hosted) em todo o layout; títulos em caixa alta e peso bold.
   - Raios: cards com raio pequeno (≈ 4–8 px), imagens com ≈ 12 px.
2. **Idioma**: `lang="pt-BR"` e toda a copy em pt-BR. Identificadores e código continuam em inglês.
3. **Header** (`src/routes/-layout/site-header.tsx`):
   - Logo em texto "KURIO" → `/`.
   - Nav `aria-label="Principal"`:
     - "Início" → `/`, ativo com sublinhado laranja.
     - "Mercado" → `/#catalogo`.
     - "Criadores" e "Aprenda": sem rota no escopo. Ficam como itens não navegáveis com `aria-disabled="true"` e um texto "Em breve" acessível (tooltip ou `sr-only`). Nunca aparentam funcionar.
   - Ações:
     - Busca (ícone): leva ao campo de busca do catálogo (`/#catalogo`) e dá foco a ele.
     - Carrinho (ícone): → `/cart`. O badge de quantidade só aparece quando o contexto `cart` expuser a contagem; hoje o badge fica oculto.
     - "Entrar": → `/login`. Com sessão ativa, mostra o nome do Colecionador (`SessionUser`).
   - `RealtimeIndicator` continua presente (`role="status"`, `data-testid="realtime-status"`), discreto e com copy pt-BR: "Offline", "Conectando…", "Ao vivo", "Reconectando…".
4. **Footer** (`src/routes/-layout/site-footer.tsx`):
   - Bloco de benefícios + newsletter: fica na fatia `home-sections`, porque é exclusivo da home.
   - Faixa institucional: "KURIO", "Feito para colecionadores, criadores e cultura", `contato@email.com` (`mailto:`) e `+55 11 4002 8922` (`tel:`).
   - Colunas de links:
     - Destinos com rota existente viram link: "Meu perfil" → `/profile`; "Coleções › <categoria>" → `/?category=<cat>#catalogo`.
     - Destinos fora do escopo (Atividade, Central de ajuda, Estúdio do criador…) viram texto não clicável com indicação "Em breve".
   - Redes sociais: ícones com nome acessível. Sem URL real, ficam desabilitados e mostram "Em breve".
   - Carteiras compatíveis: selos estáticos (MetaMask, WalletConnect, Coinbase).
   - Linha final: "© 2026 Kurio. Propriedade digital para todos."
5. **Animações**: só CSS, sem Three.js nem dependência nova. Transições de hover/foco ≤ 200 ms. Tudo respeita `prefers-reduced-motion` (já há suporte no `globals.css`).
6. **Responsivo** (390/768/1440):
   - < 768 px: a nav colapsa num menu (shadcn `sheet`, que usa o `radix-ui` já instalado), com foco preso e fechamento por Esc.
   - O footer empilha as colunas.

## Casos de borda

- Sessão expirada no meio da navegação: o header volta a mostrar "Entrar" sem recarregar a página.
- Realtime caindo: o indicador muda de estado sem deslocar o layout (largura reservada).
- Teclado: a ordem de foco é skip link → logo → nav → busca → carrinho → Entrar. Os itens "Em breve" recebem foco e anunciam o motivo.
- Menu mobile aberto e viewport passando para ≥ 768 px: o menu fecha.
- Textos longos (nome do Colecionador) truncam com `title`/`aria-label` completos.

## Critérios de aceite

- [ ] Nenhum hex fora de `globals.css`. `ARCHITECTURE.md › Desvios do Figma` atualizado: tokens amostrados do PNG, idioma pt-BR, `RealtimeIndicator` fora do design.
- [ ] `lang="pt-BR"` e copy do layout em pt-BR.
- [ ] Header e footer batem com o PNG em 1440 px (regressão visual revisada antes/depois).
- [ ] Menu mobile acessível em 390 px (Playwright mobile: abrir, navegar, Esc fecha).
- [ ] Nenhum link ou ação fora do escopo aparenta sucesso.
- [ ] Lighthouse A11y ≥ 95 em `/` (mobile e desktop).
- [ ] `pnpm typecheck && pnpm lint && pnpm test:unit && pnpm test:e2e` verdes. Os seletores E2E que mudarem de copy (ex.: "Sign in" → "Entrar") são atualizados por mudança de requisito, não para forçar o teste a passar.

## Decisões assumidas (revisar)

- **Tokens aproximados do PNG.** Se o conector Figma for autenticado, os valores são substituídos pelos exatos.
- **Fonte única Space Mono.** A Work Sans sai do bundle se não sobrar uso.
- **Mobile proposto por nós**, já que não há frame mobile.
- **"Mercado" = âncora do catálogo** na home, sem rota nova.
