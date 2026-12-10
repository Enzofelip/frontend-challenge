# Pedido duplicado no pagamento — spec

**Bounded context (semana 5):** Checkout (`src/modules/checkout/`)
**ADR relacionada:** [docs/adr/0001-pedido-duplicado.md](adr/0001-pedido-duplicado.md)
**Escala:** M

## Contexto

O colecionador já escolheu o NFT, passou pelo carrinho e está pagando. Ele confirma o Pedido e a tela fica parada: não sabe se a compra foi feita. Se clicar de novo, teme comprar duas vezes; se recarregar, teme perder o Pedido ("Eu só queria que alguém me dissesse em que pé está a minha compra", fala **reconstruída**, não citação). O enunciado exige "Impedir pedidos duplicados em cliques repetidos ou reenvios após timeout" (§3) e recuperar o estado após reconexão ou recarga (§7). Ressalva: a dor é reconstrução, sem usuário entrevistado e sem número medido de frequência, valor ou tempo. O custo é qualitativo: cobrança dupla, dúvida sobre o estado do Pedido, confirmação falsa e perda de confiança.

## Decisão

Cada compra confirmada sobre uma Cotação gera no máximo um Pedido. Repetir a confirmação (clique, reenvio após timeout, recarga, reconexão) leva ao Pedido já existente e mostra seu estado, sem criar outro. A confirmação e o Recibo só aparecem para Pedido confirmado. Detalhes e alternativas na ADR-0001.

## Fora de escopo

- Escolher tecnologia ou desenho de código para impedir a duplicação (é trabalho de Implement).
- Cotação desatualizada, cupom, disponibilidade e taxas: tratados em outras decisões do Checkout.
- Reabrir ou editar um Pedido confirmado ou recusado (estados finais).
- Medir frequência ou valor dos duplicados (não há dado hoje).

## Critérios (EARS)

1. **Ubíqua:** O checkout SHALL exibir a confirmação e o Recibo somente para Pedido efetivamente confirmado.
   Apoio: "Exibir a confirmação somente para pedido efetivamente confirmado na simulação" (§3, em "O que isso custa hoje").
2. **Orientada a evento:** WHEN o colecionador aciona a confirmação mais de uma vez para a mesma compra, o checkout SHALL manter um único Pedido.
   Apoio: "Impedir pedidos duplicados em cliques repetidos ou reenvios após timeout" (§3, em "Quem sente a dor").
3. **Orientada a estado:** WHILE o Pedido está pendente, o checkout SHALL mostrar ao colecionador que o Pedido está pendente e não SHALL aceitar novo envio da mesma compra.
   Apoio: "uma interrupção de conexão enquanto o pedido está pendente" (§7, em "Em que momento ela aparece"); "Representar pedido pendente, confirmado e recusado" (§3).
4. **Feature opcional:** WHERE o colecionador recarrega a página ou reconecta com um Pedido já existente, o checkout SHALL recuperar o estado desse Pedido sem criar outra compra.
   Apoio: "recupere seu estado sem criar outra compra" (§7, em "O que isso custa hoje").
5. **Comportamento indesejado:** IF a resposta demora demais (timeout) e o colecionador reenvia, THEN o checkout SHALL reaproveitar o Pedido já enviado em vez de criar um segundo.
   Apoio: "reenvios após timeout" (§3, em "Em que momento ela aparece").

Pergunta em aberto: o que define "a mesma compra" (mesma Cotação? mesmos itens e valores?) e quando uma nova confirmação é legítima, por exemplo após Pedido recusado? O RESEARCH.md não resolve.
Pergunta em aberto: quanto tempo caracteriza o timeout? O RESEARCH.md não dá valor.
Pergunta em aberto: o que o colecionador vê ao reenviar sobre um Pedido já confirmado ou recusado? Só se sabe que são terminais.

## Cenários (BDD)

Números são "exemplo de cenário", não requisito.

```gherkin
Cenário: cliques repetidos na confirmação
Dado uma Cotação com total de 1,5 ETH (exemplo de cenário) e nenhum Pedido ainda criado
Quando o colecionador clica 3 vezes seguidas em confirmar
Então existe 1 Pedido pendente para essa compra e o colecionador vê o estado "pendente"
```

```gherkin
Cenário: recarregar a página com Pedido pendente
Dado um Pedido pendente de 1,5 ETH (exemplo de cenário) já enviado
Quando o colecionador recarrega a página
Então o checkout mostra o mesmo Pedido como pendente e continuam existindo 1 Pedido e nenhuma confirmação ou Recibo
```

```gherkin
Cenário: reenvio após timeout e resposta de recusa
Dado um Pedido pendente cuja resposta não chegou em 10 segundos (exemplo de cenário)
Quando o colecionador reenvia a confirmação e depois a simulação recusa o Pedido
Então continua existindo 1 Pedido, agora recusado (estado final), sem confirmação nem Recibo
```

## Como eu vou saber que funcionou

- Os 3 cenários acima viram testes e passam em `pnpm test:unit` e `pnpm test:e2e`.
- Em todos, a contagem de Pedidos criados para a mesma compra é 1.
- Nenhum teste mostra confirmação ou Recibo para Pedido pendente ou recusado.
- As 3 perguntas em aberto estão respondidas antes de implementar.

## Linguagem ubíqua usada aqui

| Termo | O que significa neste projeto |
|---|---|
| Cotação | Resposta da API com subtotal, desconto, taxa de rede e total; referência para finalizar o Pedido. |
| Pedido | Compra enviada no pagamento; fica pendente, confirmado ou recusado; confirmado e recusado são finais. |
| Recibo | Retrato do Pedido confirmado, com itens, valores, taxas e transação; não muda depois. |
| Preço | No Checkout, compromisso: valor da Cotação confirmada e, depois do Pedido, valor do Recibo. |
