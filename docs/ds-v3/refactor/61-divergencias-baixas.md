# Divergências de severidade baixa da revisão

**Data:** 01/12/2026 · **Branch:** `refactor/ds-v3-61-divergencias-baixas`, a partir da `refactor/ds-v3` (`c1d50017`) · **Origem:** o «Fica para depois» do registo 50: tooltips (atraso, largura, letra), «Tente de novo.» no switch, rótulos de 13 px, o aviso MIT nos ficheiros do ticket 18 e as props `showEuro` e `currency` do campo de escudos. A referência é o canvas «Horizon DS v3 — Fundações e componentes» (quadros `Tooltip`, `Switch` e `EscudosDatas`).

## Mudança

### Tooltip

- **Atraso de 300 ms:** constante `IGRP_TOOLTIP_DELAY` em `horizon/tooltip.tsx`. É o padrão do `IGRPTooltipProvider` (era 200), do `IGRPTooltip` sem provider (era 0) e do `IGRPCopyTo` (era 700). O ⋯ das linhas (`tooltipDelayDuration`, era 0) e a célula truncada (era 200) deixam de fixar um valor e herdam os 300.
- **Sem token CSS `--duration-tooltip`:** o `delayDuration` do Radix é um número em JavaScript. Nenhum CSS leria o token.
- **Aspeto, no primitivo `TooltipContent`:** até 240 px de largura, 13 px com entrelinha 1,4, padding 6 × 10 px e raio 6 px (`rounded-control`). A seta usa a mesma cor.
- **Tokens novos `--tooltip` e `--tooltip-foreground`:** #0F2236 / #EEF3F8 no claro e #E8EDF7 / #0C2240 no escuro, com `--color-tooltip*` no `@theme inline`. Antes eram `bg-foreground text-background`.
- O `IGRPCopyTo` e a célula truncada perdem as classes que sobrepunham o tamanho (`px-2 py-1 text-xs`, `max-w-sm`).
- **WCAG 1.4.13:** o Esc fecha sem mover o foco. O teste passou antes da mudança, por isso só o confirma. O conteúdo continua «hoverable», porque o Radix tem `disableHoverableContent` a `false` por omissão e nenhum componente o muda.

### Rótulos

- O primitivo `Label` passa a 13 px, peso 500.
- **R01:** um rótulo desativado (`peer-disabled`, `group-data-[disabled=true]`) passa a `--muted-foreground` a 100 %, sem `opacity-50`. O `FieldLabel` e o `FieldTitle` seguem a mesma regra.
- Os rótulos em linha do `IGRPSwitch` e do `IGRPCheckbox` ficam em 14 px (`text-sm`), como a linha do quadro `Switch`.

### Escudos

- **`IGRPMoney`:** a prop `showEuros` passa a `showEuro`, como na spec P1 (`docs/ds-v3-p1/spec.md`, ponto 215) e no quadro. Não há alias: a versão com este componente não foi publicada.
  - Também mudaram a story `money.stories.tsx`, o teste `escudos.test.tsx` e o changeset por publicar `ds-v3-escudos-numeros.md`.
  - O template e a skill do plugin não usam o `IGRPMoney`.
- **`currency`:** a spec P1 não tem esta prop. Só o código de exemplo do quadro a mostra, com o valor `currency="CVE"`. O `cell.tsx` já usa `currency?: string` com o código ISO, e `"CVE"` já encaminha para o `IGRPMoney`. Não há nada a alinhar.

### Switch

- O quadro `Switch`, no estado «Não gravou», diz «Não foi possível guardar. Tente de novo.». O catálogo dizia «Tente novamente.».
- `switch.saveFailed` em pt-PT passa a «Tente de novo.». O inglês e o francês não mudam.
- O `IGRPAssignmentList` em modo `immediate` usa o mesmo switch, por isso o seu teste acompanha.
- O `assignmentList.saveFailed`, usado no modo em lote, não muda.

### Aviso MIT do ticket 18

Não se acrescentou nenhum aviso. Os ficheiros do ticket 18 não portam código do Astryx:

- o `ADR 0002` põe o MoreMenu `presentation="adaptive"` na lista a portar, mas a nota dele diz que só faltava a regra que escolhe entre o `vaul` e o `dropdown-menu`;
- o ticket 18 e o plano indicam só a skill `shadcn`; os tickets 15, 16 e 17 indicam o `research` do Astryx;
- nem o registo 18, nem o commit `bdabed17`, nem o merge `f011486b` falam do Astryx;
- o código é um `matchMedia("(pointer: coarse)")` com `useSyncExternalStore` (`use-coarse-pointer.ts`), um `Drawer` do vaul (`action-sheet.tsx`) e a escolha entre os dois (`row-actions-cell.tsx`). Nenhuma destas partes vem da API, dos nomes ou da estrutura do Astryx;
- o aviso que o ADR pede existe nos três ficheiros que aproveitam lógica do Astryx: `info-tip.tsx`, `timestamp.tsx` e `tree-view.tsx`.

Fica uma ideia em comum: o ponteiro escolhe a apresentação. A licença MIT protege o código, não a ideia.

## Verificação

- **TDD:** 12 testes novos ou alterados falharam antes da mudança pela razão esperada. Ficheiros:
  - `tooltip.test.tsx`: atraso de 300 ms, com e sem provider; aspeto do quadro; Esc;
  - `tokens-contrast.test.ts`: hex do `DESIGN.md` e 4,5:1 para `--tooltip-foreground` sobre `--tooltip`, nos dois temas;
  - `label.test.tsx` (novo);
  - `escudos.test.tsx`;
  - `switch-save.test.tsx`.
- **`test` do design system:** 206 ficheiros e 2 242 testes passam, 5 ignorados (1 ficheiro ignorado).
- **`typecheck` do design system:** passa.
- **`lint` do design system:** 0 erros e 4 avisos. Os avisos são `eslint-disable` sem uso em ficheiros que esta branch não muda.
- **`pnpm format:check`** (raiz) passa.
- **`pnpm lint:i18n:framework`:** «no hardcoded strings».
- **Não verificado no browser:** o aspeto dos tooltips nos dois temas e o hover por cima do tooltip com um rato real.

## Fica para depois

- **`showEuro` no `IGRPCurrencyField`:** a spec P1 e o quadro também a pedem no campo («≈ 113,37 € ao câmbio fixo de 110,265.» por baixo do campo). Hoje só o `IGRPMoney` a tem. É uma funcionalidade nova, não uma divergência de nome.
- **Papel do erro no switch:** o quadro põe o erro num `role="status"`. O `IGRPSwitch` usa `role="alert"`.
- **Rótulo do switch:** o quadro tem a linha a 14 px com peso 400. O `IGRPSwitch` usa peso 500.
- **Tooltips do primitivo `Sidebar`:** usam o `TooltipProvider` primitivo, com atraso 0 como no shadcn.
- **`IGRPInfoTip`:** abre sem atraso. É um componente à parte, com ajuda fixável.
