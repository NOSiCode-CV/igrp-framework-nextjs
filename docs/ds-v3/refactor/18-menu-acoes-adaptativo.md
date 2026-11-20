# 18: Menu de ações adaptativo

**Data:** 20/11/2026 · **Ticket:** [18-menu-acoes-adaptativo.md](../tickets/18-menu-acoes-adaptativo.md) · **Estado:** feito na branch `refactor/ds-v3-18-menu-acoes-adaptativo`

## O que se fez

O menu ⋯ das linhas do `IGRPDataTable` abre como bottom sheet num ecrã tátil e como dropdown com rato. Nas duas apresentações, o botão tem o mesmo nome, «Ações para {nome}», e as ações aparecem pela mesma ordem.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `hooks/use-coarse-pointer.ts` (novo) | `useIGRPCoarsePointer()`: `(pointer: coarse)` com `useSyncExternalStore`; no servidor dá `false` |
| `components/horizon/data-table/action-sheet.tsx` (novo) | `IGRPDataTableActionSheet` (interno): o ⋯ como `Drawer` (vaul) |
| `components/horizon/data-table/row-actions-cell.tsx` | Escolhe a apresentação pelo ponteiro; dá o nome ao ⋯ |
| `components/horizon/data-table/action-dropdown-menu.tsx` | `IGRPDataTableDropdownMenu` aceita `label` para o nome do ⋯ |
| `components/horizon/data-table/index.tsx` | Prop `getRowLabel`, passada às células pelo `meta` do TanStack |
| `i18n/strings*.ts` | `dataTable.actionsFor`: «Ações para {name}» / «Actions for {name}» / «Actions pour {name}»; `dataTable.actionsColumn`: «Ações» / «Actions» |
| `components/horizon/data-table/__tests__/row-actions-adaptive.test.tsx` (novo) | 6 testes |
| `design-system-storybook/src/stories/data-table.stories.tsx` | `RowActionsWithMouse` e `RowActionsOnTouch`, com `play` e axe em `error` |
| `plugins/igrp/skills/design-system/references/data-table.md` | Ecrãs táteis, nome do ⋯ e `getRowLabel` |
| `.changeset/ds-v3-menu-acoes-adaptativo.md` | `patch` |

### API e comportamento

- **`getRowLabel?: (row: TData) => string`** no `IGRPDataTable`. Com ela, o ⋯ chama-se «Ações para {nome}». Sem ela, continua a chamar-se «Abrir ações». Pode ser uma função inline: chega às células pelo `meta` da tabela, por isso não reconstrói as colunas nem fica desatualizada.
- **A apresentação segue o ponteiro, não a largura.** Com `(pointer: coarse)`, o ⋯ abre um bottom sheet. O botão tem a mesma caixa do ⋯ do dropdown, para as linhas manterem a altura, e uma área de toque invisível (`::after`) que o leva a 44 px. O título do sheet é o mesmo nome. Lá dentro, as ações são botões de 48 px, pela ordem das `actions` visíveis. Com rato, o ⋯ continua a ser o dropdown de antes. O render do servidor (e a hidratação) assume rato.
- **No sheet:**
  - um **link** fecha o sheet e navega;
  - uma ação **alert** ou **modal** fecha o sheet e abre o seu diálogo. Ao fechar o diálogo, o foco volta ao ⋯ da linha;
  - uma ação **custom** é o elemento que a app devolve, e fecha o sheet ao ser escolhida;
  - os ícones são os do dropdown: um link só mostra ícone se tiver `icon`; um alert mostra `AlertCircle` e um modal mostra `Edit`, quando não têm `icon`;
  - uma ação com `disabled` fica desativada.
- **Com 1 ou 2 ações**, os botões continuam na linha. Num ecrã tátil passam a ter 44 px (`pointer-coarse:size-11`), em vez de 28 ou 32 px.
- **Cabeçalho da coluna de ações:** estava vazio e passou a ter «Ações» só para leitores de ecrã (`sr-only`). O axe das stories novas acusava `empty-table-header`. O problema já existia em todas as tabelas com `actions`; as outras stories da tabela não o apanhavam porque o ficheiro tem `a11y: todo`.

## Decisões tomadas fora do ticket

- **O nome da linha vem de `getRowLabel`.** O ticket pede «Ações para {nome}» mas não diz de onde vem o nome. Não havia nenhuma prop para isso.
- **O sheet fecha antes de o diálogo abrir.** Assim, nunca há duas camadas modais (vaul e Radix) a prender o foco ao mesmo tempo.
- **O diálogo aberto guarda a ação, não a sua posição.** Se uma ação ficar escondida enquanto o diálogo está aberto (por exemplo, depois de gravar), o diálogo não muda para outra ação.
- **As stories novas têm o axe em `error`**, ao contrário do resto do ficheiro da tabela (`todo`). A story com rato fecha o menu com Escape no fim do `play`: com o menu aberto, o Radix põe `aria-hidden` no resto da página, e o axe acusa `aria-hidden-focus` no `#storybook-root`.
- **O `IGRPDataTableDropdownMenu` público** só ganhou o `label`. Os seus `items` são componentes do dropdown e não servem para o sheet, por isso a adaptação fica no ⋯ das `actions` do `IGRPDataTable`.

## Verificação

- **TDD:** os quatro testes de comportamento foram escritos antes do código e falharam pela razão esperada (não havia botão «Ações para Alice»). O teste do foco foi escrito depois do ponto da revisão. Para confirmar que apanha o problema, tirei o `focus()` e vi o teste falhar.
- O jsdom não tem `setPointerCapture`, que o vaul usa ao arrastar. O teste dá-lhe uma versão vazia.

- **Comandos:**

| Comando | Resultado |
|---|---|
| `test` do DS | passa; os testes da tabela são 81. O `build-pipeline.test.ts` passou do limite de 5 s na corrida completa e passa corrido à parte, como nas ondas anteriores |
| `lint` do DS | 0 erros; os avisos já existiam |
| `typecheck` do DS | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código |

- **Browser, a 375 px com toque simulado:**
  - a story `RowActionsOnTouch` abre o sheet com o título «Ações para User 1» e as ações Ver, Editar e Eliminar, cada uma com 48 px;
  - o ⋯ tem a caixa de 16 px do dropdown e uma área de toque de 44 px; as linhas ficam com 47 px, a altura normal;
  - na story `DataTable/ButtonModal`, o botão da linha mede 44 × 44 px.
- **Axe do Storybook:** o Storybook foi construído e servido na porta 6106, com o mesmo runner do ticket 19 (o tema muda no `prepare` e o `postVisit` confirma o tema e a largura).

| Passagem | Resultado | Stories da tabela de dados (incluindo as duas novas) |
|---|---|---|
| Tema claro, 1280 px | 551 de 557 passam; as falhas são timeouts e «The story was missing» (servidor estático) | passam todas |
| Tema claro, 375 px | 552 de 555 passam; as falhas são «The story was missing» | passam todas |
| Tema escuro, 1280 px | 526 de 557 passam; 30 stories falham por `color-contrast` | passam todas |
| Tema escuro, 375 px | 520 de 557 passam; 30 stories falham por `color-contrast`, o resto são timeouts | passam todas |

As stories que falham por contraste no escuro são as mesmas que falhavam na `refactor/ds-v3` antes da onda 4 e no ticket 19: campos (URL, Color, Select, DatePicker), Badge e PageFooter. Nenhuma falha é nova.

## Revisão

Revisão (`code-review`, nível high), com 6 pontos:
- **Corrigidos:**
  - depois de um diálogo aberto a partir do sheet, o foco ia para o `<body>`; agora volta ao ⋯ da linha (testado);
  - o diálogo aberto era guardado pela posição em `actions`, que pode mudar; agora guarda a ação;
  - o `getRowLabel` passava por uma `ref` atualizada num efeito e chegava às células com um render de atraso; agora vai pelo `meta` da tabela.
  - o ⋯ do sheet tinha 44 px e o do dropdown não tinha caixa, por isso as linhas ficavam mais altas num ecrã tátil; agora o ⋯ do sheet usa a mesma caixa e a área de toque de 44 px é invisível;
  - a documentação diz que um overlay aberto por uma ação `custom` tem de ficar fora do sheet, como já dizia para o dropdown.
  - com 1 ou 2 ações, os botões da linha tinham 28 px num ecrã tátil; agora têm 44 px (`pointer-coarse:size-11`, no `action-button-icon.tsx`).

## O que fica para depois

Nada deste ticket. Os pontos da revisão foram todos corrigidos.
