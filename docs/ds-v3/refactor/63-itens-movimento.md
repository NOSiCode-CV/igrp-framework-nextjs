# Itens realçados, movimento, camadas e grelha

**Data:** 01/12/2026 · **Branch:** `refactor/ds-v3-63-itens-movimento`, a partir da `refactor/ds-v3` · **Origem:** auditoria dos boards da página «Especificação»: «Item atual e realçado», «Durações, elevação e camadas», «Tooltip» e «Forma, ícones e grelha», do canvas «Horizon DS v3».

Os registos 62 e 64 correram em paralelo. Esta branch não mexe nos ficheiros deles: trigger do select, campos, formulário, rodapé de página, barra de alterações por gravar, botão, badge, alerta, cabeçalho de página, separadores e células da tabela. No `banner.tsx` só mudaram as classes de camada.

## Mudança

### Item realçado e selecionado

- **Realçado** (teclado ou rato): barra de 2 px em `--active-bar`, a 6 px do topo e da base, com raio, sobre o tint `--accent`, e peso 500. A barra é um `before:`, como no quadro. Antes era só `focus:bg-muted`.
  - Itens do `DropdownMenu`, `ContextMenu`, `Menubar` e `Select`, incluindo caixas, rádios e sub-menus.
  - No `Command` (e por isso no combobox, na seleção múltipla e no indicativo) o realce é o `data-[selected=true]` do cmdk.
- **Selecionado** (`data-state=checked`, `aria-checked` no combobox): ✓ e peso 500, sem barra nem fundo. Antes tinha barra, tint e peso 600.
- **Destrutivo realçado:** barra `--destructive` e tint a 10 % nos dois temas, peso 500. Sai o `dark:…/20`.
- **`IGRPMenuNavigation`:** a secção ativa passa a ter barra de 3 px, peso 600 e texto `--foreground`, como a navegação das apps (`next-ui/templates/menus/utils.ts`). Era `shadow-[inset_2px…]`, peso 500 e `text-link`.

### Durações e curvas

- Tokens novos em `tokens.css`: `--duration-fast` 150 ms, `--duration-normal` 200 ms, `--duration-slow` 300 ms, `--ease-standard` `cubic-bezier(0.23, 1, 0.32, 1)` e `--ease-move` `cubic-bezier(0.77, 0, 0.175, 1)`.
- **Sem `@theme`:** o Tailwind v4 lê as durações de `--transition-duration-*`, não de `--duration-*`. Os tokens ficam variáveis simples com os nomes do quadro, lidas com `duration-(--duration-normal)` e `ease-(--ease-standard)`. Estas classes também definem `--tw-duration` e `--tw-ease`, que o `animate-in` do tw-animate-css lê.
- **Sem `--duration-toast`:** os 5 s do toast são um número em JavaScript (`IGRPToaster`). Nenhum CSS leria o token. É a mesma decisão do registo 61 para o `--duration-tooltip`.
- Popover, menus, select, hover card, tooltip e navigation menu: 200 ms com `--ease-standard`. Diálogo, alerta e sheet: 300 ms com `--ease-standard`.
- Cor e hover (`Item`, zona do `IGRPInputFile`, lista de texto, cartões): 150 ms.
- A largura da barra lateral passa a 200 ms com `--ease-move`, porque desloca o conteúdo.
- As animações por keyframe do passo (`igrp-step-in`) e do texto (`igrp-text-fade-in`) usam `var(--duration-slow)` e `var(--ease-standard)`.
- next-ui: chevrons dos menus e o seletor de tema a 200 ms; o aviso do erro global a 300 ms.

### Movimento reduzido

- Com `prefers-reduced-motion: reduce`, uma regra global em `tokens.css` põe a neutro as variáveis de entrada e saída do tw-animate-css: `--tw-enter-scale` e `--tw-exit-scale` a 1; translate x/y, rotate e blur a 0. Fica só a opacidade.
- Usa `!important`, porque as utilities (`zoom-in-95`, `slide-in-from-top-2`) definem as mesmas variáveis no próprio elemento.

### Camadas

- Tokens novos: `--z-sticky` 10, `--z-banner` 20, `--z-overlay` 40, `--z-popover` 50 e `--z-toast` 60.
- Fundo e conteúdo do diálogo, do alerta, do sheet e do drawer: `--z-overlay`.
- Popover, menus, select, hover card, tooltip e navigation menu: `--z-popover`. Um popover aberto dentro de um diálogo fica por cima dele (50 > 40).
- Banner de ambiente e de cookies, e `IGRPNotification`: `--z-banner`. O banner deixa de ficar por cima dos diálogos (era 60 e 50).
- Toaster: `--z-toast`, no `style` da lista, porque o CSS do sonner tem `z-index: 999999999` e ganha a uma utility.
- Barra lateral (contentor fixo) e cabeçalho da app no next-ui (`header-parts`, `header-error`, `header-skeleton`): `--z-sticky`. O cabeçalho era `z-40`.

### Sombras

Só `--shadow-raised` e `--shadow-overlay`:

| Onde                                                                                                                                                                                                                    | Antes                        | Agora              |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------ |
| Sheet, viewport do navigation menu, `IGRPNotification`                                                                                                                                                                  | `shadow-lg`, `shadow`        | `--shadow-overlay` |
| Tooltip, tooltip dos gráficos, item levantado do `IGRPSortableList`, barra lateral flutuante e inset, polegar do slider, indicador do navigation menu, ligação «Saltar para o conteúdo»                                 | sem sombra, `sm`, `md`, `xl` | `--shadow-raised`  |
| Calendários, cartões (`IGRPFormList`, `IGRPMenuNavigation`, recibo, erro de segmento), controlos (`IGRPInputColor`, datas, `IGRPTagInput`, `ButtonGroupText`, `Menubar`, `Toggle`, `ToggleGroup`), aviso do erro global | `xs`, `sm`                   | sem sombra         |

- **Cartões sem sombra no hover:** `IGRPCardDetails`, `IGRPStatsCard` interativo e o documento clicável do `IGRPPDFViewer`. O hover passa a ser a borda `--primary` a 20 %, como o `IGRPCardDetails` já fazia.

### Cabeçalho e toasts

- **`scroll-padding-top`:** o `IGRPHeaderRoot` (next-ui) mede a sua altura com um `ResizeObserver`, escreve-a em `--header-h` no `<html>` e soma-a ao `scroll-padding-top`. Segue o padrão do `IGRPBanner`, que soma `--igrp-environment-banner-height` da mesma forma. Por isso a soma não repete o banner. Ao desmontar, os dois valores voltam ao que eram.
- **Toasts:** `offset` e `mobileOffset` com `bottom: calc(var(--action-bar-h, 0px) + 16px)`. Os outros lados ficam nos valores do sonner (24 px; 16 px em ecrã pequeno). A variável `--action-bar-h` chega com o registo 62. Sem ela, o toast fica a 16 px do fundo.

### Tooltip

- `TooltipContent`: `--shadow-raised` e `collisionPadding` de 16 px por omissão (o quadro pede 16 px de folga junto à margem).
- `IGRPTooltip`: `sideOffset` passa de 6 a 8 px.

### Forma e grelha

- **Barra lateral:** 240 px (era 256), recolhida 64 px (era 48), ícones de 20 px (eram 18). O padding do botão recolhido passa de 7 a 6 px, para o botão continuar com 32 px.
- **Gaveta abaixo de 1024 px:** a barra lateral chama `useIsMobile(1024)`. O hook ganhou um parâmetro opcional, e o padrão continua 768 px para os outros usos (breadcrumb, etc.). As classes `md:` da barra lateral e do `SidebarInset` passam a `lg:`, para não aparecer a barra fixa entre 768 e 1024 px antes do efeito correr. O `SIDEBAR_INSET_CLASS` do next-ui acompanha.
- **Botão de ação do item:** 24 px, centrado na vertical, com área de toque de 32 px (44 px abaixo de 768 px). Era 20 px com 32 px de toque.
- **Diálogos:** `DialogContent` e `AlertDialogContent` com 440 px por omissão (eram 448 e 512). `IGRPModalDialogContent`: `sm` 440, `md` 560, `lg` 720 (eram 448, 512 e 672). O `IGRPFormDialog` já estava certo.

## Verificação

- **TDD:** `primitives/__tests__/itens-movimento.test.tsx` (novo, 24 testes) falhou antes da mudança: 23 pela razão esperada, 1 passou por acaso. Cobre os itens dos cinco primitivos, os tokens, o movimento reduzido (lê os nomes das variáveis do próprio tw-animate-css), as camadas, o toaster, a barra lateral e as larguras dos diálogos. Inclui uma guarda sobre o código-fonte dos componentes: nenhum `z-40`, `z-50`, `z-[n]`, `duration-75…700`, `ease-linear/in/out/[…]` ou `shadow-xs…2xl`, fora dos ficheiros dos registos 62 e 64.
- `menu-navigation.test.tsx`: secção ativa com barra de 3 px, peso 600 e `text-foreground`.
- `templates/__tests__/header-camadas.test.tsx` (next-ui, novo): `--z-sticky`, `--header-h` e `scroll-padding-top`, com reposição ao desmontar.
- Três testes antigos liam as classes antigas e passaram a ler as novas: o realce do menu (`superficies.test.tsx`), o estado selecionado do menu e do select (`canvas-identidades-superficies.test.tsx`) e os ícones de 20 px da barra lateral (`canvas-identidades-estrutura.test.tsx`).
- **`test` do design system:** 211 ficheiros e 2 309 testes passam, 5 ignorados (1 ficheiro ignorado).
- **`typecheck` do design system:** passa.
- **`lint` do design system:** 0 erros e 4 avisos, em ficheiros que esta branch não muda.
- **`format:check` do design system:** só falha em `horizon/__tests__/short-viewport.test.tsx`, que esta branch não muda (já falhava na base).
- **next-ui** (depois de `pnpm build:auth`, `build:next-types` e `build:ds`): `test` com 39 ficheiros e 401 testes a passar, 3 ignorados; `typecheck`, `lint` e `format:check` passam.
- **Não verificado no browser:** o aspeto da barra dos itens nos dois temas, o movimento reduzido, a ordem das camadas com um popover dentro de um diálogo, a barra lateral a 1000 px e o botão recolhido de 64 px (o botão fica a 8 px da esquerda, não centrado).

## Fica para depois

- **Ficheiros dos registos 62 e 64:** `page-footer.tsx` (`z-10`, `shadow-md`), `unsaved-changes-bar.tsx` (`z-10`), `page-header/index.tsx` (`z-10`), cabeçalho da `IGRPDataTable` (`z-10`), `banner.tsx` (`duration-200`, `duration-150`, `shadow-lg` do banner de cookies), `primitives/tabs.tsx` e `horizon/tabs.tsx` (`shadow-sm`). Passam a `--z-sticky`, aos tokens de duração e às duas sombras quando esses registos fecharem.
- **`z-45` do contentor da barra lateral no next-ui (`root-full.tsx`):** fica fora da escala. Precisa de ver no browser se pode passar a `--z-sticky`.
- **Carrossel do login (next-ui):** `duration-1000` e `duration-350` ficam. São o ritmo de um carrossel decorativo, não a resposta a uma ação.
- **Caret do `InputOTP`:** `duration-1000` fica; é o piscar do cursor.
- **`IGRPModalDialogContent` `xl` e `full`:** fora das três larguras do quadro; ficam como estavam.
- **Botão recolhido da barra lateral:** com 64 px, centrá-lo (`mx-auto`) é uma mudança de layout que precisa de ver o next-ui no browser.
