# Domínios e linguagem ubíqua

Os termos abaixo são usados igualmente na conversa, nos contratos, no código (em inglês) e nos testes. Quando um termo novo aparecer, ele entra aqui antes de entrar no código.

## Bounded contexts

| Contexto            | Módulo      | Responsabilidade                                                                     | Eventos                 |
| ------------------- | ----------- | ------------------------------------------------------------------------------------ | ----------------------- |
| Conta e sessão      | `identity`  | Cadastro, login, logout, sessão atual, expiração, escopo do cache por usuário        | —                       |
| Catálogo            | `catalog`   | NFTs, edições, disponibilidade, destaques, busca/filtros/ordem/página (CatalogQuery) | consome `nft.updated`   |
| Favoritos           | `favorites` | Favoritos do colecionador (atualização otimista)                                     | —                       |
| Carrinho            | `cart`      | Linhas, quantidades, limites, cupom, carrinho de visitante e merge                   | consome `nft.updated`   |
| Cotação             | `pricing`   | Cotação da API e diferença entre cotações                                            | —                       |
| Pagamento e pedidos | `checkout`  | Rascunho, revisão, envio idempotente, estados do pedido, recibo                      | consome `order.updated` |
| Perfil              | `collector` | Dados do colecionador, avatar, senha                                                 | —                       |
| Carteiras           | `wallets`   | Carteiras principal/secundária, redes, conexão simulada                              | —                       |

**Shared kernel** (`src/shared/kernel`): `EthAmount`/`EthDecimal`, `Quantity`, identificadores com brand (`NftId`, `EditionId`, `UserId`, `OrderId`, …).

**Published language** (`src/contracts`): schemas dos recursos REST, do envelope de erro e dos eventos. É compartilhada entre o cliente e o backend simulado.

## Mapa de contexto

```
identity ◀── favorites
    ▲  ◀──── cart ◀──── pricing ◀──┐
    │  ◀──── wallets ◀─────────────┤
    │  ◀──── collector             │
    └─────────────────────────── checkout ──▶ cart, pricing, wallets

catalog: independente (a UI de composição fica nas rotas)
```

A seta indica dependência (quem aponta usa a interface do outro). O mapa está codificado em `CONTEXT_MAP` (`eslint.config.js`).

## Glossário

| Termo (pt)            | Código                           | Definição                                                                                                                                    |
| --------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Colecionador          | `SessionUser`, `Profile`         | Usuário autenticado que compra e coleciona NFTs                                                                                              |
| Visitante             | `session = null`                 | Usuário sem sessão; pode navegar e montar carrinho                                                                                           |
| Sessão                | `Session`                        | Usuário atual + `expiresAt`. Expirada → `SESSION_EXPIRED`                                                                                    |
| NFT                   | `Nft`, `NftSummary`, `NftDetail` | Obra digital listada no catálogo                                                                                                             |
| Edição                | `Edition`                        | Variante comprável de um NFT (Standard/Limited/Unique), com preço, `supply`, `available` e `maxPerOrder` próprios                            |
| Disponibilidade       | `available`                      | Quantas unidades ainda podem ser compradas. 0 = esgotado                                                                                     |
| Preço a partir de     | `priceFrom`                      | Menor preço entre as edições do NFT                                                                                                          |
| Destaques             | `highlights`                     | NFTs com `featuredRank`, exibidos no topo do início                                                                                          |
| Consulta do catálogo  | `CatalogQuery` / `CatalogSearch` | Busca, categorias, "só disponíveis", faixa de preço, ordenação e página, vivendo na URL                                                      |
| Versão                | `version`                        | Contador por recurso, incrementado a cada mudança de preço/estoque (ou estado do pedido). Ordena eventos                                     |
| Carrinho              | `Cart`, `CartLine`               | Linhas `(NFT, edição, quantidade)` do colecionador ou do visitante                                                                           |
| Cupom                 | `couponCode`                     | Código de desconto aplicado ao carrinho. Pode ser inválido ou expirado                                                                       |
| Cotação               | `Quote`                          | Resposta da API com subtotal, desconto, taxa de rede, total e problemas. É a referência para fechar o pedido                                 |
| Taxa de rede          | `networkFee`                     | Custo simulado da transação na rede escolhida                                                                                                |
| Diferença de cotação  | `QuoteDiff`                      | O que mudou entre a cotação aceita e a nova. Exige reconfirmação                                                                             |
| Carteira              | `Wallet`                         | Endereço do colecionador, principal ou secundária, em uma rede                                                                               |
| Pedido                | `Order`                          | Compra criada a partir de uma cotação. Estados: `pending` → `confirmed` \| `rejected`                                                        |
| Estado terminal       | `TERMINAL_ORDER_STATUSES`        | `confirmed` e `rejected`. Um pedido nunca sai deles                                                                                          |
| Chave de idempotência | `Idempotency-Key`                | Identifica uma _tentativa_ de compra. Mesma chave + mesmo conteúdo = mesmo pedido; mesma chave + conteúdo diferente = `IDEMPOTENCY_CONFLICT` |
| Recibo                | `Receipt`                        | Snapshot imutável do pedido confirmado (itens, preços, taxas, total, transação)                                                              |
| Cenário               | `Scenario`                       | Estado inicial + condições de rede do backend simulado, selecionável e reprodutível                                                          |

## Invariantes

- Valores em ETH trafegam e são guardados como string decimal canônica. Toda aritmética passa por `EthAmount`.
- Quantidades são inteiros ≥ 1 e ≤ `min(available, maxPerOrder)` da edição.
- Um evento só é aplicado se `version` for maior que a conhecida (ledger e cache).
- Eventos com escopo de usuário só são aplicados para esse usuário.
- O recibo nunca é recalculado a partir do catálogo.
- A confirmação só é exibida quando o servidor diz `confirmed`.
