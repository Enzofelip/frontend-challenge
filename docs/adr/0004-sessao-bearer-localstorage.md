# ADR-0004 — Sessão bearer em `localStorage` no ambiente simulado

**Status:** aceito · 2026-10-14

## Contexto

A sessão deve sobreviver a refresh, e o backend é o MSW rodando no próprio browser. Cookies `httpOnly` não podem ser emitidos de forma realista por um service worker.

## Decisão

- O login/cadastro retorna `accessToken`, guardado em `localStorage` (`nft.session-token`) e anexado pelo interceptor do axios.
- `GET /auth/session` é a fonte de verdade. 401 vira `session = null`.
- `SESSION_EXPIRED` em qualquer requisição limpa o token e o cache privado e redireciona ao login com `redirect`.
- Senhas existem apenas como hash (PBKDF2/WebCrypto + salt) no banco simulado.

## Consequências

- Exposição a XSS seria um risco num backend real; em produção a decisão seria cookie `httpOnly` + `SameSite`. Registrado como limitação.
- O token também autentica o handshake do Socket.IO (`auth.token`).
