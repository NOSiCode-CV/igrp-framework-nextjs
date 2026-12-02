---
'@igrp/igrp-framework-react-design-system': patch
---

Low-severity fixes from the canvas review:

- Tooltips open after 300 ms (`IGRPTooltip`, `IGRPTooltipProvider`, `IGRPCopyTo`, data-table row actions and truncated cells). They are at most 240 px wide, with 13 px text, line height 1.4, 6 × 10 px padding and a 6 px radius. New tokens `--tooltip` and `--tooltip-foreground`: #0F2236 / #EEF3F8 in light, #E8EDF7 / #0C2240 in dark.
- Field labels are 13 px, weight 500. A disabled label uses `--muted-foreground` instead of 50 % opacity (also `FieldLabel` and `FieldTitle`). Switch and checkbox labels stay at 14 px.
- `IGRPMoney`: the `showEuros` prop is now `showEuro`.
- `IGRPSwitch`: the save error says «Não foi possível guardar. Tente de novo.».
