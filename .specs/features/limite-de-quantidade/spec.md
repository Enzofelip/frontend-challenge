# Limite de quantidade no detalhe do NFT Specification

**Approved**: 2026-12-10 - user: "finaliza isso pra mim"

## Problem Statement

No detalhe do NFT (contexto Catálogo, `src/modules/catalog/`), o colecionador escolhe uma Edição e a quantidade que quer comprar. Hoje o detalhe só lista as Edições com a disponibilidade (`available`/`supply`) e marca "Sold out" quando é 0; o controle de quantidade ainda não existe. A regra: o colecionador não consegue escolher mais unidades de uma Edição do que a disponibilidade dela.

## Goals

- [ ] Nenhuma quantidade acima da disponibilidade da Edição selecionada é aceita no detalhe (ex.: disponibilidade 3, quantidade 4 não é aceita).
- [ ] Uma Edição com disponibilidade 0 aparece como indisponível e não permite escolher quantidade.

## Out of Scope

Explicitamente fora. Documentado para evitar crescimento do escopo.

| Feature | Reason |
| ------- | ------ |
| Adicionar ao carrinho e limite de quantidade dentro do carrinho | Outro contexto (carrinho); esta feature mexe só no Catálogo |
| Revalidar a disponibilidade no checkout | Contexto Checkout fora do escopo desta feature |
| Favoritos no detalhe | Não faz parte da regra de limite de quantidade |
| Reagir a `nft.updated` enquanto o detalhe está aberto | Proposta: tratar na fatia de tempo real (ver Q4) |

---

## Must never

| # | Must never | Criterion |
| --- | --- | --- |
| N1 | O colecionador ter escolhido uma quantidade acima da disponibilidade da Edição selecionada | QTD-02 |
| N2 | O colecionador conseguir escolher alguma quantidade de uma Edição com disponibilidade 0 | QTD-05 |

## External behavior

None - a feature só usa a disponibilidade que o detalhe já recebe da API simulada do próprio projeto (MSW); nenhuma terceira parte é tocada.

## Assumptions & Open Questions

Cada ambiguidade está resolvida ou registrada aqui. O usuário delegou as decisões Q1 a Q5 (ver Answers); cada linha abaixo guarda o padrão escolhido.

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Q1 Quantidade pedida acima do limite quando a quantidade atual é menor que o limite (ex.: atual 1, tenta 4, disponibilidade 3) | A quantidade passa a ser o limite (3) | O cenário só cobre atual = limite; ajustar ao limite é a leitura mais simples de "limite de quantidade" | y - delegated |
| Q2 Como o limite é informado ao colecionador | Mensagem de texto visível e associada ao controle de quantidade, contendo o número do limite (3) | CHALLENGE §8 exige feedback acessível; o texto exato não está no enunciado | y - delegated |
| Q3 Quantidade mínima | 1; 0 e negativos nunca são aceitos | CHALLENGE §3: "Quantidades são inteiras"; o mínimo não está escrito | y - delegated |
| Q4 Disponibilidade muda em tempo real (`nft.updated`) com o detalhe aberto | Fora de escopo desta feature | CHALLENGE §7 trata o evento em outra parte; evita misturar contextos | y - delegated |
| Q5 Troca de Edição com a quantidade já escolhida acima do limite da nova Edição | A quantidade passa a ser o limite da nova Edição | Mantém a regra do limite sem criar novo cenário | y - delegated |

**Open questions:** none - all resolved or logged above.

## Answers

- Q1-Q5 (padrões propostos): "finaliza isso pra mim" - delegated, defaults in Assumptions (Q1, Q2, Q3, Q5), Out of Scope (Q4), criteria QTD-02, QTD-03, QTD-04

## User Stories

### P1: Limitar a quantidade à disponibilidade da Edição ⭐ MVP

**User Story**: Como colecionador, quero que o detalhe do NFT não me deixe escolher mais unidades do que a Edição tem disponíveis, para não tentar comprar o que não existe.

**Why P1**: É a regra central do limite de quantidade (CHALLENGE §3, "Catálogo e detalhe").

**Acceptance Criteria**:

1. **QTD-01** WHEN o colecionador escolhe no detalhe uma quantidade igual ou menor que a disponibilidade da Edição selecionada (ex.: quantidade 3 com disponibilidade 3) THEN the system SHALL aceitar a quantidade escolhida.
2. **QTD-02** IF o colecionador tenta escolher uma quantidade maior que a disponibilidade da Edição selecionada (ex.: quantidade 4 com disponibilidade 3) THEN the system SHALL manter a quantidade em no máximo a disponibilidade (3).
3. **QTD-03** IF o colecionador tenta escolher uma quantidade maior que a disponibilidade da Edição selecionada (ex.: quantidade 4 com disponibilidade 3) THEN the system SHALL informar o limite da Edição (3).
4. **QTD-04** The system SHALL tratar a quantidade escolhida no detalhe como um número inteiro.

**Independent Test**: Abrir o detalhe de um NFT com uma Edição de disponibilidade 3, escolher a quantidade 3 (aceita) e tentar a quantidade 4 (mantém 3 e informa o limite de 3).

---

### P1: Edição sem disponibilidade ⭐ MVP

**User Story**: Como colecionador, quero ver claramente quando uma Edição não tem disponibilidade, para não tentar escolher quantidade dela.

**Why P1**: É o limite extremo da mesma regra (CHALLENGE §3, "edição indisponível").

**Acceptance Criteria**:

1. **QTD-05** WHILE a Edição selecionada no detalhe tem disponibilidade 0 the system SHALL impedir a escolha de qualquer quantidade.
2. **QTD-06** WHILE a Edição selecionada no detalhe tem disponibilidade 0 the system SHALL exibir a Edição como indisponível.

**Independent Test**: Abrir o detalhe de um NFT com uma Edição de disponibilidade 0 e ver a Edição indisponível, sem controle de quantidade utilizável.

---

## Sources

- `docs/CHALLENGE.md` §3, "Catálogo e detalhe" - "O detalhe deve suportar acesso direto, NFT inexistente, edição indisponível e limite de quantidade."
- `docs/CHALLENGE.md` §3, "Carrinho" - "Quantidades são inteiras."
- `cenarios-manuais.md` - 3 cenários (quantidade 3 de 3, quantidade 4 de 3, disponibilidade 0)
- `GLOSSARIO.md` (colado no fim do `CLAUDE.md`) - NFT, Edição, Disponibilidade
