# Skill do plugin, histórias e verificação do Storybook

**Data:** 02/12/2026 · **Branch:** `refactor/ds-v3-68-documentacao-stories`, a partir da `refactor/ds-v3` (`e947a926`) · **Origem:** o «Fica para depois» dos registos 57, 64 e 65: a skill do plugin e as histórias não acompanhavam as mudanças 58 a 65, o `IconGallery` passava o tempo do `test-storybook` e havia 4 erros de tipos nas histórias. Também a decisão de 02/12/2026 sobre os títulos de cartão.

Os agentes 66 e 67 mudaram código de componentes ao mesmo tempo. Esta branch não mexe em `packages/design-system/src/components/**` nem no `src` do framework.

## Mudança

### Skill do plugin (`plugins/igrp/skills/igrp-design-system/`)

| Ficheiro                   | O que mudou                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SKILL.md`                 | Linhas novas na tabela: `IGRPStatusBadge`, `IGRPSignInForm` e `IGRPOtpField`. O `IGRPAlert` com `title` e `action`. Armadilha nova: o botão desativado continua focável (`aria-disabled`), com `disabledReason`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `references/horizon.md`    | `IGRPButton`: `disabled` passa a `aria-disabled` (exceção dos triggers de popup), `disabledReason` com tooltip de 300 ms e texto abaixo de 768 px, a largura fixa a processar e o tooltip do botão só de ícone. `IGRPAlert`: `tint` por omissão, `title` e `action`. `IGRPBanner`: ambiente em Basalto com `role="note"`, manutenção com `title`. `IGRPStatusBadge`: `suspended` e `review`, e os tons (pendente = aviso, expirado = erro). `IGRPTabs`: `underline` por omissão. `IGRPModalDialogContent`: 440 / 560 / 720. `IGRPEmptyState`: o motivo do horizonte. `IGRPPageHeader`: o traço. Partes fixas estáticas abaixo de 480 px. `--action-bar-h`. Entradas novas: `IGRPSignInForm`, `IGRPOtpField` e `IGRPMoney` com `showEuro`. O título de cartão tem 15 px e peso 700. |
| `references/forms.md`      | O que todos os campos partilham: rótulo de 13 px que não fica vermelho, ajuda e erro de 13 px, id da ajuda `{id}-description` (era `{id}-helper`), anel `--focus-ring-destructive`, ajuda escondida num campo desativado sem motivo e `--field-gap`. O erro global é um `IGRPAlert` com o id `{formId}-error`. O `IGRPCodeField` aponta para o `IGRPOtpField`.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `references/utilities.md`  | Tokens novos (tooltip, banner, anéis, barra, raios `control`, `inner`, `surface` e `pill`). Durações, curvas, camadas e as duas sombras, lidas com `-(--nome)`. As variáveis que o DS escreve no `<html>`. A densidade com `data-density` e os valores. `formatToHex` e `igrpCheckEntityAccent` (next-ui). `useIsMobile(breakpoint)`.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `references/primitives.md` | Alvos de toque com a densidade acima de 768 px. Aspetos que a app não deve mudar: item realçado e item marcado nos menus, tooltip (300 ms, 240 px, 13 px, Basalto), rótulo de 13 px, barra lateral de 240 / 64 px com gaveta abaixo de 1024 px, diálogo de 440 px.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

A skill não tem validador nem testes neste repositório. Nenhum script lê `plugins/igrp`. O `skill.json` fica na versão 1.0.0, como nas mudanças anteriores à skill.

### Histórias

| História                                       | Ficheiro                             |
| ---------------------------------------------- | ------------------------------------ |
| `Components/Button/DisabledWithReason`         | `button.stories.tsx`                 |
| `Components/Button/LoadingKeepsWidth`          | `button.stories.tsx`                 |
| `Components/StatusBadge/AllStatuses` (nova)    | `status-badge.stories.tsx` (novo)    |
| `Components/Banner/Environment`                | `banner.stories.tsx`                 |
| `Components/Banner/Maintenance`                | `banner.stories.tsx`                 |
| `Components/Tabs/UnderlineDefault`             | `tabs.stories.tsx`                   |
| `Components/PageHeader/WithStroke`             | `page-header.stories.tsx`            |
| `Components/EmptyState/WithHorizon` (nova)     | `feedback-states.stories.tsx` (novo) |
| `Components/DropdownMenu/HighlightedVsChecked` | `dropdown-menu.stories.tsx`          |

- Todas têm `a11y: { test: 'error' }`.
- O alerta com `title` e `action` já tinha a história `Tint` (registo 65). A densidade já tinha `Foundations/Density`. Ficaram como estavam.
- `HighlightedVsChecked` abre o menu com `modal={false}`. Com o menu modal, o Radix põe `aria-hidden` na raiz, que tem o trigger focável, e o axe falha (`aria-hidden-focus`). O `play` carrega na seta para baixo e confirma o `data-highlighted` no 1.º item, com o 2.º marcado.
- O controlo `variant` do banner passa a incluir `environment` e `maintenance`.

### `IconGallery`

- A história completa fica com `tags: ['!test']`, por isso o `test-storybook` não a corre. Desenha mais de 2 000 ícones, cada um carregado à parte, e passava os 60 s com carga (registo 57).
- História nova `IconGallerySearch`: o mesmo componente, com a pesquisa «arrow» já escrita. O `test-storybook` continua a testar a galeria, a pesquisa e o realce do texto.
- O componente ganhou o parâmetro `initialSearch`.

### Erros de tipos das histórias

| Erro                                                                                        | Correção                                        |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `button.stories.tsx:287`: `canvasElement` com tipo `any`                                    | tipo explícito `{ canvasElement: HTMLElement }` |
| `data-table.stories.tsx:376` (2 erros): `Record<string, boolean>` não é `RowSelectionState` | `useState<RowSelectionState>`, importado do DS  |
| `data-table.stories.tsx:431`: o ícone `Trash2` não existe na lista do DS                    | `Trash`                                         |

O tipo do `play` no botão vem do `IGRPButtonProps`, que é uma união: o Storybook não consegue inferir o contexto.

### Títulos de cartão

Decisão de 02/12/2026: os títulos de cartão, de secção de formulário e de cartão de gráfico têm 15 px e peso 700, como o código (`CardTitle`, `IGRPFormSection`, `IGRPChartCard`) e o canvas.

- `docs/ds-v3/spec.md` dizia «600 nos títulos». Ganhou uma linha com a regra dos títulos de cartão.
- A skill diz o mesmo na entrada do `IGRPCard`.
- Nenhum outro documento do repositório dizia 18 px. O `DESIGN.md` da workspace fica fora deste repositório.

## Verificação

| Verificação                                                                           | Resultado                                                         |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `tsc --noEmit` do Storybook (depois de `build:auth`, `build:next-types` e `build:ds`) | 0 erros (eram 4)                                                  |
| ESLint nas histórias mudadas                                                          | 0 erros e 0 avisos                                                |
| Prettier nas histórias mudadas                                                        | aplicado                                                          |
| `test-storybook` nas 10 histórias mudadas e no alerta, porta 6021                     | 84 de 84 passam, depois de corrigir o `aria-hidden-focus` do menu |

- A 1.ª passagem deu 83 de 84: falhou o `HighlightedVsChecked`, pela razão acima.
- O Prettier mudou também a formatação de linhas antigas em `data-table.stories.tsx`, `tabs.stories.tsx` e `icon.stories.tsx`.
- Não se correu o `test-storybook` em todas as histórias.
- Não verificado no browser: o aspeto das histórias novas nos dois temas.

## Fica para depois

- **Banner de manutenção:** a decisão 14 do registo 65 tira o `role="status"`, mas o código ainda o tem. A skill não diz o papel. É código de componente, fora desta branch.
- **Versão da skill:** se a skill passar a ser publicada com versões, estas mudanças pedem uma subida no `skill.json`.
