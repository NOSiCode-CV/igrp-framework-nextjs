---
"@igrp/igrp-framework-react-design-system": patch
---

Cards, charts, menus, dialogs and toasts follow the canvas «Identidades v3».

- `Card`: 1px `--border` edge instead of a 10% ring, radius 12px (`rounded-surface`), 16px top and bottom padding, 18px sides, 10px gap, no shadow. `size="sm"`: 12px, 14px and 8px. `CardTitle` is 15px bold.
- `IGRPStatsCard`: `cardBorder="rounded-xl"` now draws a 12px radius; the card has no shadow.
- `Dialog` and `AlertDialog`: radius 12px, 18px padding, 10px gap. The title is 17px/600 and the description has a 1.5 line height.
- `DropdownMenu`, `ContextMenu`, `Menubar`, `Select` and `Popover` content: radius 10px. Their items are 36px tall with 10px side padding and a 10px gap; a disabled item is muted instead of half transparent. A checked radio item and the selected `SelectItem` sit on `--accent` at weight 600 with a 2px `--active-bar` on the left.
- Vertical bar chart: bars rounded 4px at the top only, 14px apart, on a `--border` baseline. Horizontal bars round only the value end. `barRadius` (and a series' `radius`) also accept a four-corner tuple.
- `ChartLegendContent`: 10px swatches with a 2px radius, muted text.
- `IGRPToaster`: `richColors` now defaults to `false`. Toasts use the card surface with the overlay shadow, 12px 14px padding, a 600 title, a 13px muted description, and for success, error, warning and info an edge and icon in the status colour (edge at 35%).
