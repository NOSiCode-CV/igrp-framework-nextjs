# Componentes básicos alinhados com os boards

**Data:** 01/12/2026 · **Branch:** `refactor/ds-v3-64-componentes-basicos`, a partir da `refactor/ds-v3` · **Origem:** auditoria dos boards da página «Especificação»: «Botão», «Badge e tag», «Alerta e banner», «Tooltip», «Alvos de toque», «--input e --border nos controlos», «Marca e lockup», «Horizonte e formatos locais», «Densidade», «Forma, ícones e grelha» e «Acento por entidade».

Os agentes 62 (campos, formulário, barras) e 63 (menus, tokens de tempo, camadas e sombra, diálogos, sidebar, tooltip, toaster) trabalharam ao mesmo tempo, noutras cópias. Esta branch não mexe nos ficheiros deles.

## Mudança

### Botão

- **Altura mínima:** os tamanhos com texto (`default`, `sm`, `lg`) usam `min-h-*` em vez de `h-*`. O rótulo cresce com o espaçamento de texto da WCAG 1.4.12 e nada fica cortado. Os tokens de densidade não mudam.
- **`whitespace-nowrap` fica:** no board, o `.btn` tem `white-space: nowrap`.
- **Desativado:** `disabled` passa sempre a `aria-disabled`, com ou sem motivo. O botão continua focável. O clique é cancelado, e por isso o Enter num campo também não submete o formulário.
  - Exceção: um trigger de popup (`aria-haspopup` ou `role="combobox"`) sem `disabledReason` mantém o `disabled` nativo. O menu e a lista abrem com teclas e com o ponteiro, e um clique cancelado não os trava. É o caso do `IGRPCombobox`, do `IGRPDatePicker` e do `IGRPIconPicker`.
- **Motivo:** o `disabledReason` abre num tooltip ao fim de 300 ms ou com o foco, e sai o `title` nativo. Abaixo de 768 px aparece como texto por baixo do botão (13 px, `--muted-foreground`), ligado por `aria-describedby`.
  - O texto é um irmão do botão, não um filho.
  - A árvore do botão não muda quando o motivo aparece ou desaparece. Assim o botão não é recriado e o foco não se perde. O `IGRPSignInForm` mostrou o problema: o teste do bloqueio guardava o elemento.
- **A processar:** o rótulo fica no botão, invisível e com `aria-hidden`. O spinner e o texto ficam por cima, em posição absoluta, por isso o botão não muda de largura.
- **Só ícone:** o `aria-label` aparece num tooltip. Se um `IGRPTooltip` já envolve o botão, só aparece esse (contexto novo `IGRPTooltipTriggerContext`).
- **Variantes:**
  - O fantasma perde o `dark:hover:bg-muted/50`.
  - A ligação passa a peso 500, com padding 0 4 px.
  - O outline (o «Secundário» do board) passa a fundo transparente.
- **Spinner:** 14 px ao lado do rótulo. Nos tamanhos só de ícone fica com os 16 px do ícone.
- **`--destructive-foreground`:** passa a #FFFFFF nos dois temas.
- **Quem usa:**
  - O `IGRPLookupField` deixa o `IGRPTooltip` sem `disabled`, porque o botão já recebe o foco.
  - O «Seguinte» bloqueado do `IGRPMultiStepForm` usa o `disabledReason`.

### Badge e tag

- **`IGRPBadge`:** quebra linha e nunca corta (`whitespace-normal`, sem `overflow-hidden`), com `min-h-[22px]`, peso 500, intervalo de 6 px e `rounded-pill`.
- **`IGRPStatusBadge`:** estados novos `suspended` («Suspenso» / «Suspensa», tom de aviso) e `review` («Em análise», tom de informação), em pt, en e fr. O `pending` e o `expired` não mudam.
- **`IGRPTag`:** 13 px, raio 6 (`rounded-control`), sem borda e padding esquerdo de 10 px.
- **`IGRPCount`:** `rounded-pill`.

### Alerta e banner

- **`IGRPAlert`:**
  - Variante nova `tint`, que passa a ser a predefinida: o tom a 8 % sobre a superfície, a borda a 35 %, o título em `--foreground` com peso 600 e o texto em `--muted-foreground`. Só o ícone leva o tom.
  - As variantes `solid`, `soft` e `outline` continuam.
  - Props novas `title` e `action`, numa grelha de 20 px, texto e ação. Abaixo de 768 px a ação passa para baixo do texto.
  - Raio de 10 px (`rounded-inner`) e padding de 14/16 px.
- **Banner de ambiente:**
  - Basalto (#0F2236) com texto #EEF3F8 nos dois temas, com os tokens novos `--banner-env` e `--banner-env-foreground`. Os do tooltip não servem, porque invertem no escuro.
  - 36 px de altura mínima e 13 px de letra.
  - Badge mono de 12 px com borda de 1 px a 30 % sobre fundo transparente.
  - `role="note"`.
  - As classes de camada (`z-[60]`) não mudaram, mas estão na mesma linha que mudou. O merge com a 63 pode ter conflito nessa linha.
- **Banner de manutenção:**
  - Ícone de aviso de 20 px.
  - Tint a 10 %, borda inferior a 30 %, padding 8/8/8/20, 48 px de altura mínima e `role="status"`.
  - Prop nova `title`, a negrito antes do texto.
- **Fechar:** o X diz «Fechar» (en «Close», fr «Fermer») e passa a 44 px abaixo de 768 px (`max-md:size-11`). Antes passava só com o ponteiro grosso.

### Controlos e tabela

- **Paginação:** a página atual fica com peso 600.
- **Chips do `IGRPMultiSelect` e do `IGRPCombobox`:**
  - X fantasma de 14 px e 8 px entre chips.
  - A etiqueta quebra linha e não é cortada.
  - `rounded-pill`.
- **Células:**
  - O texto quebra em qualquer largura e nunca é cortado.
  - As colunas numéricas ficam numa linha, alinhadas à direita.
  - O `IGRPDataTableCellTooltip` mostra duas linhas antes das reticências.
- **Data e hora:** o `IGRPDataTableCellDate` com `dateOptions.hour` escreve «10/11/2026, 10h42». Usa o formatador do `IGRPTimestamp`, exportado internamente como `igrpFormatDateTime`.

### Marca e horizonte

- **Símbolo:** a linha passa a `y=13`, com 3 px de altura e `rx=1.5`.
- **`IGRPBrandLockup`:**
  - Nome da app com 15 px, a negrito.
  - 14 px de intervalo.
  - Nome da entidade com 13 px e peso 600.
  - Wordmark a negrito, com `tracking-[-0.01em]`.
- **`IGRPEntitySwitcher`:** o monograma sem emblema passa a contorno tracejado em `--input`, sem o fundo `--primary`.
- **Estados vazios:**
  - `first-time` e `no-data` mostram o motivo do horizonte (72 × 28: sol em `--brand-sun`, linha em `--border`) em vez do ícone. `no-results` e `done` mantêm o ícone.
  - O primitivo `Empty` passa a moldura tracejada em `--border`, raio 12 e fundo `--card`.
  - O `IGRPEmptyState` tem `role="status"`, e o texto vai até 40ch.
- **`IGRPPageHeader`:**
  - Linha inferior em `--border`, com um traço de 2 × 64 px em `--active-bar` por baixo do início do título.
  - Título de 24 px.
  - O `[@media(max-height:479px)]:static` do registo 60 fica.
- **`IGRPTabs`:**
  - `underline` passa a ser a variante predefinida.
  - 40 px de altura, padding de 12 px, peso 500 em repouso e 600 quando selecionado.
  - Indicador de 2 px, recuado 8 px de cada lado, com raio de 2 px.
  - Os links do `as="nav"` seguem a mesma regra.

### Grelha e entidade

- **Página:** o `<main>` do `IGRPRootProvidersFull` tem 16 px de margem abaixo de 768 px e 24 px acima, até 1280 px de largura, centrado.
- **`--radius-pill`:** token novo e utilitário `rounded-pill`, usados no badge, no contador e nos chips. A tag fica com o raio 6, como no board.
- **Acento por entidade:**
  - `igrpCheckEntityAccent(theme, name, value)` é novo no next-ui. Só aceita o `--primary` no claro, e o `--primary` e o `--link` no escuro.
  - Contraste mínimo de 4,5:1: texto branco sobre o acento, acento sobre #F7F9FC (claro) e ligação sobre #0C2240 (escuro).
  - Recusa uma cor que não consegue medir, como uma palavra-chave ou um `color-mix()`.
  - O design system exporta `formatToHex` para isto.

## Verificação

- **TDD:** os testes novos falharam antes da mudança pela razão esperada. Ficheiros:
  - `button-basicos.test.tsx` (11)
  - `basicos-canvas.test.tsx` (10)
  - `identidade-canvas-64.test.tsx` (10)
  - `layout.test.tsx` e `cell-date.test.tsx` (4)
  - `branding-accent.test.ts` (12)
- **Testes atualizados:** 19 ficheiros fixavam as classes, os textos ou o `disabled` nativo antigos.
  - Botão: `toBeDisabled` passa a `aria-disabled` no botão, no `settings`, no `code-field`, no `lookup`, no `button-link` da tabela e no wizard.
  - Classes: `min-h-*`, `bg-transparent`, `rounded-pill`, `text-2xl` e `font-medium`.
  - Textos e papéis: «Fechar» e `role="note"`.
- **Design system:**
  - `test`: 214 ficheiros e 2 324 testes passam.
  - `typecheck` passa.
  - `lint`: 0 erros e os 4 avisos que já existiam.
  - `format:check` falha só em `short-viewport.test.tsx`, que esta branch não muda.
- **next-ui:** `test` (39 ficheiros, 412 testes), `typecheck`, `lint` e `format:check` passam. Antes foi preciso correr `build:auth` e `build:next-types`, que não estavam construídos nesta cópia.
- **`pnpm lint:i18n:framework`:** «no hardcoded strings».
- **Não verificado no browser:** os tooltips do botão, o texto do motivo a 375 px, a largura a processar, os banners e o traço do horizonte.

## Fica para depois

- **Acento por entidade:**
  - O `igrpParseBranding` ainda aceita os 50 tokens, e o `IGRP_BRANDING_CORE_TOKENS` também os lista.
  - Restringir aqui deita fora, sem aviso, as marcas que já estão guardadas. Também muda o contrato do editor do Centro de Aplicações, que lê o catálogo.
  - Falta decidir a migração das marcas e ligar o `igrpCheckEntityAccent` ao parse e ao editor.
- **Descrição em duplicado:** com o tooltip do motivo aberto, o Radix junta o id do tooltip ao `aria-describedby`, e o motivo é lido duas vezes.
- **Trigger de popup com motivo:** fica com `aria-disabled`, como antes. Um menu ainda abre com as setas.
- **Células:** o board pede no máximo 2 linhas, mas também pede reticências só quando há um elemento focável. O texto simples quebra sem limite. Só o `IGRPDataTableCellTooltip` corta às 2 linhas.
- **Página com o traço do horizonte:** o traço fica à esquerda do cabeçalho. Com o botão de voltar, não fica por baixo do início do título.
- **Renomear props:** `variant="primary"` no botão e `color` → `status` ficam fora deste registo.
- **Skill do plugin e stories:** não foram revistas para o `IGRPAlert` `tint`, os estados novos do badge e o `IGRPTabs` sublinhado por omissão.
