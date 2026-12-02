# 71 — `middleware.ts` passa a `proxy.ts`

Data: 02/12/2026. Branch: `refactor/ds-v3-71-proxy`.

## Porquê

O Next.js 16 marca o ficheiro `middleware` como obsoleto e muda-lhe o nome para `proxy`. Na migração 115 (Next 16), o template manteve `src/middleware.ts` para correr em Edge. O `proxy` corre só em Node.js, e o código do template não precisa de Edge.

## Mudança

- `templates/demo-v1/src/middleware.ts` passa a `src/proxy.ts`, e a função exportada passa a `proxy`. O código é o mesmo.
- O teste `middleware.test.ts` passa a `proxy.test.ts`; o `auth-bypass.test.ts` importa `proxy`.
- A camada «Middleware» da página inicial passa a «Proxy» e aponta para `src/proxy.ts` (en, fr, pt).
- Comentários e docs do template (`AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/`, `next.config.ts`, `lib/auth*.ts`, `logout-pending.ts`, `api/csp-report`) passam a dizer `proxy.ts`. O `CLAUDE.md` do template diz agora Next.js 16.
- `@igrp/framework-next-auth`: o README, os comentários do `config.ts` e o teste que compara o matcher do template passam a `proxy.ts`. Sem mudança de API: `igrpMiddlewareDecision` e a entrada `/middleware` mantêm o nome.
- Migração 119 `119-middleware-to-proxy`: cria `src/proxy.ts`, apaga `src/middleware.ts` só se for igual ao do template (payload 115) e substitui os outros ficheiros. Um `middleware.ts` alterado fica, com aviso; o Next.js não arranca com os 2 ficheiros, e a migração diz como juntar.

## Verificação

| Verificação | Resultado |
|---|---|
| Testes do template | 54 de 54 |
| `tsc --noEmit` e Biome no template | passam |
| `next build` | passa; mostra `ƒ Proxy (Middleware)`, sem aviso de obsoleto |
| Testes do migrator | 205 de 205 |
| Testes do `next-auth` | 522 (1 ignorado, já antes) |
| `ci:local` drift e e2e | passam |

## Fica para depois

Nada.
