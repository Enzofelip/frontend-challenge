# Contratos de eventos (Socket.IO)

Fonte de verdade: `src/contracts/events.ts`.

## Transporte

- Socket.IO v4 com `transports: ['websocket']`, **path `/realtime/`** e namespace padrão (`/`).
- Autenticação no handshake: `auth: { token }` (bearer da sessão, ou `null` para visitante).
- Cada evento é emitido com o nome = `type` e um único argumento, o envelope.
- No ambiente simulado, o "servidor" é o MSW (`ws.link` + `@mswjs/socket.io-binding`). Limitações em [ADR-0001](../adr/0001-msw2-socketio-binding.md).

## Envelope

```ts
{
  id: string            // identidade estável do evento (de-duplicação)
  type: 'nft.updated' | 'order.updated'
  resource: { type: 'nft' | 'order', id: string }
  version: number       // versão do recurso APÓS a mudança (ordenação)
  occurredAt: string    // ISO-8601
  scope: { kind: 'public' } | { kind: 'user', userId: string }
  data: …               // específico do tipo
}
```

## Regras do cliente

1. Envelope inválido → descartado.
2. `scope.kind === 'user'` com `userId` diferente da sessão atual → descartado.
3. `id` já visto → descartado (duplicata).
4. `version` ≤ última versão vista do recurso → descartado (antigo).
5. Os handlers só sobrescrevem o cache se `version` > versão no cache, porque a REST pode estar à frente.
6. Na reconexão, as queries com `meta.realtime` são refeitas (eventos perdidos são recuperados pela REST).

## `nft.updated` ✅

Mudança de preço e/ou disponibilidade de um NFT. Escopo: `public`.

```ts
data: {
  nftId: string
  priceFrom: EthDecimal          // novo menor preço entre edições
  available: number              // nova disponibilidade total
  editions: { id: string, price: EthDecimal, available: number }[]
}
```

Efeitos:

- **catálogo** [implementado]: corrige listas, destaques e detalhe;
- **carrinho** [planejado]: invalida carrinho e cotação e anuncia a mudança;
- **checkout** [planejado]: a cotação aceita fica desatualizada e exige reconfirmação.

## `order.updated` ⏳

Mudança de estado de um pedido. Escopo: `user` (dono do pedido).

```ts
data: {
  orderId: string
  status: 'pending' | 'confirmed' | 'rejected'
  reason: string | null // motivo de recusa
}
```

Efeitos (planejados): atualizam `['private', userId, 'order', orderId]` e a máquina de checkout. `confirmed`/`rejected` são terminais. Após um terminal, a tela de recibo/recusa busca `GET /orders/:id` para obter o snapshot.
