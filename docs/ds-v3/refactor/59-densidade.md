# Densidade por ecrã: `data-density`

**Data:** 01/12/2026 · **Branch:** `refactor/ds-v3-59-densidade`, a partir da `refactor/ds-v3` (`c1d50017`) · **Origem:** quadro «Densidade» (Fundações), regra R35 de `.interface-design/system.md` e a densidade do `DESIGN.md`; ficou de fora em [46-alvos-toque.md](46-alvos-toque.md)

## Mudança

Um ecrã escolhe a densidade com `data-density="compact|normal|comfortable"` no contentor. Sem o atributo, a densidade é normal, igual aos tamanhos de antes. Abaixo de 768 px é sempre confortável. O texto fica a 14 px nas três.

O `tokens.css` define os valores (em rem; aqui em px):

| Token          | compacta | normal | confortável |
| -------------- | -------- | ------ | ----------- |
| `--control-h`  | 32       | 36     | 44          |
| `--control-px` | 12       | 16     | 24          |
| `--icon-btn`   | 32       | 36     | 44          |
| `--item-h`     | 32       | 36     | 44          |
| `--th-h`       | 32       | 40     | 44          |
| `--row-h`      | 36       | 52     | 52          |
| `--option-h`   | 32       | 32     | 44          |
| `--field-gap`  | 12       | 16     | 24          |

- A regra dos 768 px está agora num só sítio: um `@media (width < 48rem)` no `tokens.css`, que dá os valores confortáveis a `:root` e a qualquer `[data-density]`. O limite é o mesmo do `max-md:` do Tailwind (48rem).
- Os componentes leem os tokens com classes como `h-(--control-h)`. Não foi preciso `@theme`.

Componentes que passaram a ler os tokens:

| Token          | Componentes                                                                                                                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--control-h`  | `Button` (tamanho `default`), `Input`, `InputGroup`, `NativeSelect`, `SelectTrigger`, `Toggle` (tamanho `default`), seletor de país do `IGRPInputPhone`, quadrado do `IGRPInputColor`, caixa do `IGRPTagInput`, valor do `IGRPSecretField` |
| `--control-px` | `Button` (tamanho `default`)                                                                                                                                                                                                               |
| `--icon-btn`   | `Button` (tamanho `icon`), reticências da `Pagination`                                                                                                                                                                                     |
| `--item-h`     | itens do `DropdownMenu`, `ContextMenu`, `Menubar` e `Select`, `SidebarMenuButton` (tamanho `default`), trigger do `NavigationMenu`, itens do `IGRPTreeView`                                                                                |
| `--th-h`       | cabeçalho do `IGRPDataTable`, `TableHead`                                                                                                                                                                                                  |
| `--row-h`      | células do `IGRPDataTable`                                                                                                                                                                                                                 |
| `--option-h`   | `CommandItem` (listas do `IGRPCombobox` e do `IGRPMultiSelect`)                                                                                                                                                                            |
| `--field-gap`  | grelha do `IGRPForm`, `IGRPFormSection`                                                                                                                                                                                                    |

- Nestes componentes saíram os `max-md:h-11` e `max-md:size-11`, porque o token já dá 44 px abaixo de 768 px.
- Os tamanhos fixos (`xs`, `sm`, `lg`, `icon-xs`, `icon-sm`, `icon-lg`) não mudaram e mantêm o seu `max-md:`.
- Os itens de menu passaram de `py-2` para `min-h-(--item-h) py-1.5`: a 36 px ficam iguais, e na densidade compacta descem a 32 px.

## Tamanhos de hoje passam a normal

O quadro dava ao cabeçalho da tabela 36 px, à linha 44 px e às opções do combobox 36 px. Hoje são 40, 52 e 32 px. Por decisão de 01/12/2026, os tamanhos de hoje passaram a ser a coluna normal, no código, no `DESIGN.md`, na R35 e no quadro «Densidade»:

- `--th-h` 32 / 40 / 44.
- `--row-h` 36 / 52 / 52: a linha confortável fica igual à normal.
- `--option-h` (novo) 32 / 32 / 44: as opções das listas são um token à parte, porque os itens de menu ficam nos 36 px.

Sem atributo, nada muda no desktop. Abaixo de 768 px, o cabeçalho da tabela passa de 40 para 44 px e as opções do combobox de 32 para 44 px.

O `TableCell` (`p-2`, sem altura fixa, cerca de 37 px) continua sem token.

O `DESIGN.md` dava ao botão um padding de 12 / 16 / 20 px e o quadro 12 / 16 / 24. Usou-se o quadro, e o `DESIGN.md` foi corrigido.

## Verificação

| Comando                 | Resultado                                           |
| ----------------------- | --------------------------------------------------- |
| `test` do design system | 2 243 testes passam (5 ignorados), em 206 ficheiros |
| `typecheck`             | 0 erros                                             |
| `lint`                  | 0 erros (4 avisos que já existiam)                  |
| `format:check` (raiz)   | passa                                               |

- `density.test.tsx` (novo) confirma os valores das três densidades e do bloco abaixo de 768 px no `tokens.css`, e as classes dos tokens nos componentes. Falhou antes da mudança (14 de 14).
- Atualizados os testes que fixavam as classes antigas: `touch-targets`, `phone-field`, `canvas-identidades-controlos`, `canvas-identidades-estrutura`, `canvas-identidades-superficies` e `canvas-switch-botao`.
- História nova: «Foundations/Density», com as três densidades lado a lado e `a11y: { test: 'error' }`.
- Medido no Storybook («Foundations/Density»): botão e campo com 32 / 36 / 44 px a 1280 px, e 44 px nas três a 375 px, sem scroll horizontal.

## Fica para depois

- Abaixo de 768 px mudam agora coisas que o registo 46 deixou de fora: os itens de menu, de navegação e da árvore passam a 44 px, o padding do botão `default` passa a 24 px e o intervalo entre campos a 24 px. É a regra do quadro, mas falta medir a 375 px.
- Os botões que servem de trigger de campo (`IGRPCombobox`, `IGRPMultiSelect`) seguem o padding do botão, por isso ficam com 24 px de padding na densidade confortável.
- Um `IGRPButton` de ícone dentro de um `InputGroup` com densidade confortável no desktop fica com 44 px, igual ao campo. A regra que o reduz a 32 px continua só abaixo de 768 px.
