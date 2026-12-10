# RESEARCH — pedido duplicado no pagamento

> Nota de método: não houve usuário para entrevistar nesta execução. Tudo que não é citação literal do enunciado (docs/CHALLENGE.md, §3 e §7) está marcado como **[RECONSTRUÇÃO]**. Citações literais estão entre aspas e com a seção de origem.

## Quem sente a dor

**[RECONSTRUÇÃO]** O colecionador que está comprando um ou mais NFTs no marketplace: uma pessoa que já escolheu o que quer, já passou pelo carrinho e está na etapa final de pagamento, usando uma carteira cadastrada para pagar. Não é alguém navegando; é alguém prestes a gastar dinheiro e que precisa confiar que o sistema o protege de gastar duas vezes ou de não saber se gastou.

Do lado do dono do negócio (quem escreveu o enunciado), a dor aparece como exigência: o enunciado pede "Impedir pedidos duplicados em cliques repetidos ou reenvios após timeout" (§3, Pagamento e confirmação).

## Em que momento ela aparece

No passo de **confirmar o pedido no pagamento**, logo depois que o colecionador aciona a confirmação e antes de saber o resultado. O enunciado delimita três situações nesse intervalo:

- Cliques repetidos na confirmação (§3: "cliques repetidos").
- Reenvio depois de a resposta demorar demais (§3: "reenvios após timeout").
- Interrupção de conexão com o pedido ainda pendente (§7: "uma interrupção de conexão enquanto o pedido está pendente"), seguida de reconexão ou de recarregar a página.

**[RECONSTRUÇÃO]** O instante crítico é a "zona cinzenta": o pedido pode já ter sido recebido, mas a tela ainda não mostra nenhum resultado. É nela que a pessoa decide entre esperar, clicar de novo ou recarregar.

## O que essa pessoa diria, com as próprias palavras

**[RECONSTRUÇÃO — não é citação]** Fala imaginada a partir da dor descrita no enunciado, não registrada de um usuário real:

> "Cliquei em confirmar e a tela ficou parada. Não sei se a compra foi feita ou não. Se eu clicar de novo, tenho medo de comprar duas vezes. Se eu recarregar a página, tenho medo de perder o pedido. Eu só queria que alguém me dissesse em que pé está a minha compra."

## O que isso custa hoje

**Sem dado medido.** Não há números de frequência, de valor ou de tempo para este problema. O custo é descrito só em termos qualitativos, ancorados no enunciado:

- **Dinheiro** **[RECONSTRUÇÃO]**: risco de o mesmo item ser cobrado duas vezes, caso o clique repetido ou o reenvio gere um segundo pedido. O enunciado trata isso como algo a impedir (§3).
- **Erro** **[RECONSTRUÇÃO]**: o colecionador fica sem saber se o pedido está pendente, confirmado ou recusado. O enunciado exige que esses três estados sejam representados e que se recuperem após refresh ou reconexão (§3).
- **Confiança** **[RECONSTRUÇÃO]**: se a tela mostrar confirmação sem o pedido estar de fato confirmado, a pessoa acredita ter comprado o que não comprou. O enunciado exige "Exibir a confirmação somente para pedido efetivamente confirmado na simulação" (§3).
- **Tempo e ansiedade** **[RECONSTRUÇÃO]**: a pessoa espera, hesita e tenta se verificar por conta própria, sem ter como medir se a compra saiu.
- **Perda do pedido** **[RECONSTRUÇÃO]**: o medo de que recarregar a página apague o pedido em andamento. O enunciado pede que, após reconectar ou recarregar, o usuário "recupere seu estado sem criar outra compra" (§7).

## O que já foi tentado (se algo foi)

Segundo o enunciado, nada foi implementado ainda no checkout; o documento só exige o comportamento esperado. Não há histórico de gambiarras, processos manuais ou ferramentas anteriores, e nenhum foi inventado aqui. O que existe é a lista de exigências do dono do negócio:

- Impedir pedidos duplicados em cliques repetidos ou reenvios após timeout (§3).
- Representar pedido pendente, confirmado e recusado, com recuperação após refresh ou reconexão (§3).
- Exibir a confirmação somente para pedido efetivamente confirmado (§3).
- Recuperar o estado após reconexão ou recarga sem criar outra compra; confirmado e recusado são terminais (§7).

## Ligação com a semana 5

Contexto **Checkout** (`src/modules/checkout/`). Termos do glossário envolvidos:

- **Pedido**: a compra enviada no pagamento, que fica pendente, confirmada ou recusada; confirmada e recusada são estados finais. É o centro desta dor: o problema é um Pedido sendo criado duas vezes ou ficando sem estado conhecido.
- **Cotação**: a referência para finalizar o Pedido. A dor se liga a ela porque o colecionador confirma sobre uma Cotação, e reenviar não pode produzir um segundo Pedido sobre a mesma compra.
- **Recibo**: o retrato do Pedido confirmado, que não muda. Só deve existir para Pedido efetivamente confirmado.
- **Preço**: no Checkout é um compromisso, o valor da Cotação confirmada, e depois o valor do Recibo. Cobrar duas vezes seria comprometer esse valor duas vezes.

Núcleo do projeto, do glossário: o checkout "nunca duplica um pedido em clique repetido ou timeout".

---

## Checklist de saída da sessão de Research

- [x] Não tem nenhuma palavra de solução técnica neste arquivo (nome de lib, de tabela, de
      endpoint). Se tiver, apague — isso é trabalho da sessão de Plan.
- [x] Uma pessoa que não conhece o seu projeto consegue ler isto e entender o problema.
- [ ] Você conseguiria mostrar este arquivo pra pessoa que sente a dor e ela diria "é
      isso mesmo" — não "não é bem assim". (Não verificado: sem usuário nesta execução; o conteúdo é reconstrução.)
