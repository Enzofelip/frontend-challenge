# Cenários: limite de quantidade no detalhe do NFT

Contexto: Catálogo (src/modules/catalog/)
Regra: o colecionador não consegue escolher mais unidades de uma edição do que a disponibilidade dela.
Origem (docs/CHALLENGE.md §3): "O detalhe deve suportar acesso direto, NFT inexistente, edição indisponível e limite de quantidade."

```gherkin
Funcionalidade: Limite de quantidade no detalhe do NFT

  Cenário: Quantidade igual à disponibilidade da edição
    Dado um NFT com uma edição de disponibilidade 3
    Quando o colecionador escolhe a quantidade 3 no detalhe
    Então a quantidade 3 é aceita

  Cenário: Quantidade acima da disponibilidade da edição
    Dado um NFT com uma edição de disponibilidade 3
    Quando o colecionador tenta escolher a quantidade 4 no detalhe
    Então a quantidade continua em 3
    E o colecionador é informado do limite de 3

  Cenário: Edição sem disponibilidade
    Dado um NFT com uma edição de disponibilidade 0
    Quando o colecionador abre o detalhe do NFT
    Então a edição aparece como indisponível
    E o colecionador não consegue escolher nenhuma quantidade
```
