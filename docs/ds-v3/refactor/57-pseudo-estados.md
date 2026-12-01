# Pseudo-estados no Storybook, reflow a 320 px e verificação

**Data:** 01/12/2026 · **Branch:** `refactor/ds-v3-57-pseudo-estados`, a partir da `refactor/ds-v3` (`c1d50017`) · **Origem:** os pontos 4 e 5 do que faltava no DS v3 (registo 52: «nenhuma story mostra o hover nem o pressionado»; registo 56: `test-storybook` por correr) e os desenhos a 320 px que o passo 4 dos canvas deixou em aberto.

## Mudança

- **Addon `storybook-addon-pseudo-states` 10.6.9** no `design-system-storybook`. A versão acompanha o Storybook 10.6.9 instalado. O addon reescreve as regras `:hover`, `:active` e `:focus-visible`, incluindo as que o Tailwind v4 põe dentro de `@media (hover: hover)`.
- **Stories novas em `Components/Button`:** `Hover`, `Pressed` e `FocusVisible`, com as 6 variantes.
- **`tree-view.stories.tsx`:** o ícone `Building2` não existe na lista de ícones do DS. Passou a `Building`. Era um erro de tipos que já existia.

Sem changeset: o pacote do Storybook é privado.

## Visto no browser

- **Hover:** o primário e o destrutivo escurecem, o outline, o secundário e o fantasma ganham fundo, e a ligação ganha o sublinhado de 2 px.
- **Pressionado:** o primário fica em `--primary-active` (`oklch(0.272 …)`, #012456). O outline e o fantasma ficam em `--muted-active` (`oklch(0.866 …)`, #CBD4DE). O destrutivo mantém o fundo do hover, como decidiu o registo 51.
- **Foco por teclado:** o anel de 2 px com 2 px de folga, em todas as variantes.

## Reflow a 320 px

A Reflow Rule nomeia cinco componentes que devem funcionar a 320 px. Medi-os com o Playwright a 320×700, com os diálogos e os toasts abertos. A sonda procura elementos que passam da largura e não estão dentro de um contentor com scroll.

| Componente            | Stories                                                                                           | Resultado                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Diálogo de formulário | `scoped-picker`, `assignment-dialog`, `modaldialog` com formulário e com cabeçalho e rodapé fixos | sem transbordo                                                                                                                |
| Form e FormList       | `form-examples`, `form-examples-2`, 3 de `formlist`, `multistepform`                              | sem transbordo                                                                                                                |
| Toaster               | `toaster-story`, `repeated-toast`                                                                 | o toast tem 288 px, entre margens de 16 px. Só a lista invisível do sonner passa 16 px da margem, e a página não ganha scroll |
| Cabeçalho de página   | 3 de `pageheader`                                                                                 | sem transbordo                                                                                                                |
| Tabela em cartões     | `mobile-cards`, `mobile-priority`                                                                 | sem transbordo                                                                                                                |

Nada a corrigir no código.

## Verificação

- **`test-storybook` em todas as stories** (4 workers): 614 de 615 passam, incluindo as 3 novas. Falhou o `IconGallery` por tempo (60 s). Sozinho passa em 43 s: desenha mais de 2.000 ícones e fica perto do limite quando há carga.
- **`test` do design system:** 2.235 de 2.236 passam. O teste `phone-field` «tem o indicativo à parte» falhou com o `test-storybook` a correr ao mesmo tempo. Sozinho passou 2 vezes.
- **`typecheck` do design system:** passa.
- **`tsc` do Storybook:** ficam 4 erros que já existiam (`button.stories.tsx:287`, `data-table.stories.tsx:376`). O CI não corre este `tsc`.

## Não verificado

- **Leitor de ecrã real:** não há NVDA nem JAWS que eu possa conduzir. As verificações anteriores usaram a árvore de acessibilidade (registos 45 a 48).
- **Ecrã tátil real:** só emulado (`pointer: coarse`, registo 45).

## Fica para depois

- O `IconGallery` precisa de um tempo maior no `test-storybook`, ou de menos ícones por story.
- Os 4 erros de tipos das stories.
