# Verificação completa depois das correções do canvas

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-36-acertos-canvas` (a `refactor/ds-v3` em `e9a7e9e2` mais o clique na linha, o editor e o chat)

## Resultado

`pnpm build:framework` e depois `pnpm ci:local`: os 6 trabalhos passam.

| Trabalho | Resultado | Tempo |
|---|---|---|
| `drift` (template-migrator) | passa | 14 s |
| `skills` | passa | 0 s |
| `i18n` | passa | 4 s |
| `verify` (test, lint, typecheck de todos os pacotes) | passa | 297 s |
| `e2e` (8 testes de fumo no template, em modo de pré-visualização) | passa | 112 s |
| `storybook` (todas as stories) | passa | 155 s |

O e2e confirma o chrome novo no template: a página inicial dentro da estrutura da app, a navegação lateral com o item atual, a pasta de menu, a paleta de comandos, a página 404 e o modo de pré-visualização.

## Avisos do axe

O job `storybook` deixa 43 avisos do axe, não erros. Todos vêm de stories de 19 ficheiros marcados com `a11y: { test: 'todo' }` desde 14/09/2026 (a lista em atraso de contraste e acessibilidade): alert, avatar, button, command, data-table, focus-ring, form-list, form, image-cropper, image, info-card, combobox, search, with-addons, menu-navigation, page-header, stepper, tabs e link. As stories com o axe em `error` passam todas, por isso as mudanças do canvas não trouxeram violações novas.

Corri o axe (`axe-core` 4.14) sobre essas 43 stories para saber o que são:

| Regra | Stories | Causa |
|---|---|---|
| `color-contrast` | 22 | Tabs (texto inativo #687684 sobre muted, 4,16:1), InfoCard (`opacity-80` sobre cor sólida, 4,08:1), Alert info (3,83:1), With Addons (azul cru #2B7FFF, 3,76:1), Link com `variant="solid"` na página (1,05:1), Stepper |
| `image-alt` | 4 | stories de `IGRPImage` sem `alt` |
| `aria-allowed-attr`, `aria-input-field-name` | 6 | `ImageCropper`: atributos de slider num elemento sem papel |
| `button-name` | 4 | botões só com ícone sem nome nas stories de Button e um select da DataTable |
| `aria-prohibited-attr` | 3 | Avatar: `aria-label` num `span` sem papel |
| `heading-order` | 3 | PageHeader: as stories mostram vários `h3` seguidos |
| `aria-required-children`, `landmark-unique`, `empty-table-header` | 3 | Command com separador dentro da lista, Form com dois landmarks iguais, coluna de expandir da DataTable sem texto no cabeçalho |

## Para depois

- A lista `todo` do axe é anterior ao DS v3 e fica como está. Os casos de componente (contraste dos Tabs, InfoCard, Alert, With Addons; ImageCropper; Avatar; cabeçalho vazio da coluna de expandir) merecem um ticket próprio.
