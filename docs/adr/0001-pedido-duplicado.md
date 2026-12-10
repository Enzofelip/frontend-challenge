# ADR-0001: Tratar cada compra como um único Pedido, mesmo com reenvio

## Status

Proposta

## Contexto

O colecionador está na etapa final de pagamento, confirma o Pedido e, antes de ver o resultado, a tela fica sem resposta. Nessa zona cinzenta ele pode clicar de novo, reenviar após demora ou recarregar a página, e não sabe se comprou. O enunciado pede "Impedir pedidos duplicados em cliques repetidos ou reenvios após timeout" (§3) e que, após reconexão ou recarga, o usuário "recupere seu estado sem criar outra compra" (§7). A dor é reconstrução (não houve usuário para entrevistar) e não há dado medido de frequência ou valor. Envolve dinheiro, então o erro custa caro e é difícil de desfazer.

## Decisão

Cada compra confirmada pelo colecionador sobre uma Cotação gera no máximo um Pedido. Qualquer repetição da confirmação (clique repetido, reenvio após timeout, retorno após recarga ou reconexão) não cria outro Pedido: o colecionador é levado de volta ao Pedido já existente e vê o estado dele (pendente, confirmado ou recusado). O Recibo e a confirmação só aparecem para Pedido efetivamente confirmado.

## Alternativas consideradas

- Só impedir o segundo clique na tela: descartada, porque não cobre reenvio após timeout, recarga nem reconexão.
- Aceitar duplicados e corrigir depois: descartada, porque o colecionador seria cobrado duas vezes (Preço comprometido duas vezes) e a correção chegaria tarde.

## Consequências

**Positivas:**
- O colecionador não corre o risco de pagar duas vezes por apertar de novo ou recarregar.
- O estado do Pedido fica sempre recuperável, o que reduz a ansiedade de não saber "em que pé está a compra".
- Alinha com o núcleo do projeto: o checkout nunca duplica um Pedido em clique repetido ou timeout.

**Negativas / trade-offs:**
- O sistema precisa decidir o que significa "a mesma compra" (ponto aberto na spec).
- Uma repetição legítima (o colecionador de fato quer comprar de novo) não pode ser confundida com reenvio; esse limite ainda não está definido.
- Pedido confirmado e recusado são terminais: não há como "reabrir" um Pedido para tentar de novo.

Spec relacionada: `docs/pedido-duplicado-spec.md`
