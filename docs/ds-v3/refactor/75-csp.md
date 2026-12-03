# 75 — CSP aplicada no template

Data: 03/12/2026. Branch: `refactor/ds-v3-75-csp`.

## Mudança

- `templates/demo-v1/src/proxy.ts`: em produção, o proxy envia `Content-Security-Policy` em vez de `Content-Security-Policy-Report-Only`. Com `IGRP_CSP_ENFORCE=false`, esse ambiente volta ao modo de relatório.
- `img-src` aceita `blob:`, a pré-visualização dos campos de ficheiro do DS (`input/file.tsx`, `image-cropper.tsx`). Sem isso, a CSP aplicada bloqueava a pré-visualização.
- Uma entrada de `NEXT_PUBLIC_ALLOWED_DOMAINS` escrita como URL é usada tal como está. Antes dava `https://https://…`.
- `next.config.ts`: só o comentário do `X-XSS-Protection`.
- `.env.example`: chave nova `IGRP_CSP_ENFORCE`.
- Migração 122 `122-csp-enforced` (`file.write` dos três ficheiros), lock do template e changeset do migrator.

Motivo: o modo de relatório não bloqueia nada, por isso não protegia contra XSS. O application-center já aplicava a CSP antes do template, e voltou a aplicá-la no SP0 (`f5edeba`). O template passa a fazer o mesmo, para todas as apps derivadas ficarem iguais.

## Verificação

| Verificação | Resultado |
|---|---|
| Testes do proxy do template | 32 de 32 (1 novo: `IGRP_CSP_ENFORCE=false`) |
| `tsc --noEmit` do template | passa |
| `check:drift` | passa |
| Testes do migrator | 205 de 205 |

## Fica para depois

- Verificar a CSP aplicada num build de produção (`pnpm build && pnpm start`). Não foi feito nesta sessão.
- Publicar o migrator com a migração 122.
