---
"@igrp/igrp-framework-react-design-system": patch
---

The data table, status badges and pagination follow the canvas «Identidades v3».

- `IGRPDataTable`: the table box has a 10px radius on the card colour. Header cells are 38px tall, 13px/600 in the muted colour. Body cells are 52px tall with 0 12px padding (the virtual row estimate is now 53px).
- `IGRPDataTableCellLink`: the name reads as text, in the foreground colour at weight 500, underlined in `--input`, with no arrow icon by default (`showIcon` now defaults to `false`).
- The row actions trigger (⋯) is muted.
- `IGRPDataTableFilterInput`: the default icon is `Search` at 16px, in the muted colour.
- `IGRPBadge`: 8px side padding and weight 600. The `soft` variant has no edge and a background of `color-mix(in oklch, <colour> 14%, var(--card))`; `secondary` uses the muted text colour the same way. `indigo` uses 10%, so its text keeps 4.5:1 in light.
- Numeric pagination (`pagination={{ type: "numeric" }}`): the range «1–6 de 42» at 13px on the left, «Anterior» and «Seguinte» as 30px text buttons, 30px page buttons with a 6px radius, and the current page edged in `--input` at weight 700 with no fill. New catalog keys `dataTable.previous` and `dataTable.next`.
- Default pagination: the range uses an en dash and reads «1–6 de 42» at 13px in the muted colour.
