# Identidade Atlântico como no canvas

**Data:** 23/11/2026 · **Branch:** `refactor/ds-v3-26-identidade-canvas`, a partir da `refactor/ds-v3` (`3fe8c8fb`), integrada por merge, `46753375` · **Origem:** comparação do canvas «Horizon · Identidades v3» com o `tokens.css`

Registo reconstruído a partir do histórico do git a 30/11/2026. A branch tem 1 commit (`d2dc5af0`). O registo da fase está em [ds-v3-p1/refactor/02-identidade-canvas.md](../../ds-v3-p1/refactor/02-identidade-canvas.md), que entrou no mesmo commit.

## O que mudou

### Hover do primário

- Token novo `--primary-hover`: #01306C no claro, #0B4FB0 no escuro.
- O `Button` e o `Badge` `default` usam-no, em vez de `bg-primary/80` e `/90`.

### Controlos marcados no escuro

- `--control-checked` volta ao Atlântico, com contorno #5F86C6 e marca branca. Isto reverte a Névoa da decisão 2 de [23-decisoes-spec.md](23-decisoes-spec.md).
- O `Switch` ganha o contorno `--control-checked-border`. Sem ele, a calha marcada tinha 1,56:1 sobre o card.

### Gráficos de uma série

- Token novo `--chart-single` (#5F86C6): `createChartConfig` dá-o a uma série sem cor.
- Token novo `--chart-peak`: Atlântico no claro, Céu #BCD3F5 no escuro.
- `IGRPVerticalBarChart`: a prop `highlightPeak` (por omissão `true`) pinta a barra mais alta com `--chart-peak`. A função `chartPeakIndex` escolhe a barra.

### Ficheiros de apoio

- `COMPONENTS.md`: deltas do `Switch` e dos controlos marcados.
- Changeset `ds-v3-identidade-canvas` (`patch`), com a migração.

## Verificação

O commit acrescenta testes:

- `tokens-contrast.test.ts`: 3:1 para o contorno do controlo marcado, `--chart-single` e `--chart-peak` sobre o card; 4,5:1 para o texto sobre `--primary-hover`.
- `charts/__tests__/lib.test.ts`: 3 casos para `--chart-single` e `chartPeakIndex`.

O registo da P1 diz que 1603 testes passam e que nada foi visto num browser. O git não guarda essas execuções.
