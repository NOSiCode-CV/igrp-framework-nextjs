---
'@igrp/igrp-framework-react-design-system': patch
---

Add screen density. Set `data-density="compact"` or `"comfortable"` on a screen container to resize its controls (32 / 36 / 44 px), menu and navigation items, icon buttons, table headers and rows, combobox options and the gap between form fields. Without the attribute the density is normal, which keeps today's sizes. Below 768 px the density is always comfortable. `tokens.css` exposes the values as `--control-h`, `--control-px`, `--icon-btn`, `--item-h`, `--th-h`, `--row-h`, `--option-h` and `--field-gap`.
