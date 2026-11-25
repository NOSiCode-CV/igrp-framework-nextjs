# Desvios ao canvas: auditoria em tabela, histórico do dossiê e tipos dos testes

**Data:** 25/11/2026 · **Branch:** `refactor/ds-v3-49-desvios-canvas`, a partir da `refactor/ds-v3` (`fff2a1ba`) · **Origem:** «O que ficou de fora» das ondas 5 e 6 ([48-onda6-ronda2.md](48-onda6-ronda2.md)), pedido a 25/11/2026: fazer já os 3 desvios ao canvas. Ficam à espera de uma decisão a densidade por ecrã, mudar o nível na árvore, as vistas e as ações em lote na caixa de trabalho, e as teclas de uma letra.

2 agentes em paralelo (auditoria, dossiê). O coordenador corrigiu os erros de tipos, reviu o trabalho e viu tudo no Storybook.

## O que se fez

| Peça | Como ficou |
|---|---|
| `IGRPAuditLog variant="page"` | Segue o T18: um `IGRPDataTable` com Data (`IGRPTimestamp`) · Ação · Utilizador · Entidade · Resultado (`IGRPStatusBadge` «Sucesso» / «Recusado», campo novo `result`). A 375 px passa a cartões: a ação é o título, o resultado fica por baixo, e a data, o utilizador e a entidade são campos. As alterações e o motivo abrem-se num diálogo «Alterações», a partir da ação «Ver alterações» da linha. `filterSummary` mostra «Últimos 7 dias · sem filtros» e o botão «Período e filtros», fechado por omissão, que abre o `toolbar` da app. `onClearFilters` mostra «Nenhum evento corresponde aos filtros» com «Limpar filtros». `variant="entity"` fica igual. |
| `IGRPCaseFile` | O histórico segue o quadro: a partir de 1280 px, uma coluna de 360 px; entre 1024 e 1280 px, o botão «Histórico» no cabeçalho abre-o numa gaveta à direita; abaixo de 1024 px, é o último separador. `historyHref` mostra «Ver na auditoria» ao lado do título nos 3 casos. O `history` monta-se num só sítio de cada vez (uma auditoria montada 3 vezes faria 3 pedidos). |
| `IGRPDataTable` | `meta.mobileTitle` escolhe a coluna que é o título do cartão. Sem ela, o título continua a ser a 1.ª coluna. |
| Tipos dos testes | Corrigi os 5 erros antigos em 3 ficheiros: uma ação `type: "button"` que não existe, `getValue()` como texto, e a duração do toast. O `typecheck` do pacote passou a correr também o `tsconfig.json`, que inclui os testes, por isso estes erros já não passam despercebidos. |

## Acertos do coordenador

- **Data nos cartões da auditoria:** o agente reordenava as colunas abaixo de 640 px (Ação primeiro), porque os cartões tiravam a 1.ª coluna para título; antes da hidratação, o cartão saía sem a data. Corrigi a causa nos cartões, com `meta.mobileTitle`, e tirei o contorno. Teste novo.
- **Evento só com motivo:** agora também tem «Ver alterações», porque o diálogo mostra o motivo.
- **Valor do separador «Histórico»:** passou de `"history"` a `"__igrp-case-file-history"`, para não colidir com uma secção da app com esse `id`.
- **«Ver na auditoria»:** usava a cor primária, que o teste de cores proíbe no texto. Passou a `IGRPLink`, com a cor e o sublinhado das ligações.

## O que ficou de fora

- Na página de auditoria, os filtros e a ligação ao URL continuam a ser da app (`toolbar`).
- A gaveta do dossiê não fecha sozinha se a janela passar de 1024 ou 1280 px com ela aberta.
- O texto do quadro «O utilizador e a entidade têm de coincidir exatamente.» descreve os filtros de uma app; a app junta-o pelo `empty`.

## Verificação

| Comando | Resultado |
|---|---|
| `test` do design system | 2095 testes passam (11 novos) |
| `typecheck` (agora com os testes), `lint` | 0 erros |
| `lint:i18n:framework` | sem textos fixos |

No Storybook (`Horizon/Domain v3 Round 2`):

- A auditoria a 1100 px é a tabela do T18, com o resumo e «Período e filtros».
- A 375 px aparecem 4 cartões, com a data como campo.
- O dossiê mostra a coluna a 1440 px, o botão a 1100 px e o separador a 375 px.
- O axe não encontra violações nas 2 histórias, nos 2 temas, e nenhuma transborda.
