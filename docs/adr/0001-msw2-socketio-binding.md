# ADR-0001 — MSW 2 + `@mswjs/socket.io-binding` 0.2, path `/realtime/`, só WebSocket

**Status:** aceito · 2026-10-14

## Contexto

O desafio exige que o tempo real use `socket.io-client` contra uma simulação com MSW, compatível com o protocolo Socket.IO. Em 2026-10-14:

- `msw@3.0.3` é a versão mais recente. A integração com Socket.IO para o MSW 3 (`ws.link(url, { extensions: [new SocketIo()] })`) existe só no `main` do repositório da binding, sem release no npm.
- `@mswjs/socket.io-binding@0.2.0` (a única versão publicada) declara `peerDependency msw ^2.10.2` e expõe `toSocketIo(connection)`.
- O `WebSocketHandler` do MSW 2 remove o prefixo `/socket.io/` da URL antes de casar o padrão do `ws.link`.
- O MSW não intercepta o long-polling do Engine.IO, só WebSocket padrão.
- A binding faz o handshake (`0{…}` e `40{…}`) mas **não** envia os pings do Engine.IO. Sem eles, o cliente fecha a conexão após `pingInterval + pingTimeout` (30 s).
- O engine.io-client captura `globalThis.WebSocket` quando o módulo é avaliado.

## Decisão

- Fixar `msw@^2.15` e `@mswjs/socket.io-binding@0.2.0`.
- Cliente: `io(url, { path: '/realtime/', transports: ['websocket'], auth: { token } })`.
- O path `/realtime/` (e não `/socket.io/`) faz o `ws.link` casar só o socket da aplicação. Sem isso, a URL efetiva seria a raiz da origem e colidiria com o WebSocket de HMR do Vite.
- O hub envia o ping (`"2"`) a cada 25 s por conexão.
- O `socket.io-client` é importado dinamicamente na primeira conexão, depois que o MSW aplicou o patch em `WebSocket`.

## Consequências

- Só o namespace padrão, eventos de texto, sem acknowledgements e sem binário.
- Um backend real precisa expor o Socket.IO em `/realtime/` (configuração padrão do servidor Socket.IO, opção `path`).
- O "servidor" vive dentro da aba: não há eventos entre abas.
- Migrar para o MSW 3 quando a binding publicar a versão com `extensions`. O impacto fica restrito a `src/mock-server/realtime/hub.ts`.
