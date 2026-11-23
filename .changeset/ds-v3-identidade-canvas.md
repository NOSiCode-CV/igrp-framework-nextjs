---
"@igrp/igrp-framework-react-design-system": patch
---

Identidade Atlântico como no canvas «Identidades v3».

- **Hover do primário:** o botão e o badge `default` passam a `--primary-hover`, mais escuro no claro (#01306C) e mais claro no escuro (#0B4FB0). Antes eram `bg-primary/80` e `/90`, que no claro clareavam e no escuro quase desapareciam. Token novo: `--primary-hover` (`bg-primary-hover`).
- **Controlos marcados no escuro:** checkbox, rádio e switch voltam ao fundo Atlântico (#023E8A) com contorno #5F86C6 e marca branca, em vez da Névoa com marca escura (decisão de 22/11/2026, revertida). O switch ganha esse contorno, porque o fundo sozinho tem 1,56:1 sobre o card.
- **Gráficos de uma série:** uma série sem cor própria usa `--chart-single` (#5F86C6) em vez de `--chart-1`. No `IGRPVerticalBarChart`, a barra mais alta leva `--chart-peak`: Atlântico no claro, Céu #BCD3F5 no escuro. Desliga-se com `highlightPeak={false}`.

Migração:

- Uma app que contava com `--chart-1` num gráfico de uma série passa `color: "var(--chart-1)"` na série.
- Uma app que mudou `--control-checked` no escuro para outra cor deve rever o contraste do contorno (`--control-checked-border`, 3:1 sobre o card).
