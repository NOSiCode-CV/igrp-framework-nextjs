---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
---

The active navigation item and a selected table row now share one mark: the selection tint plus a 2px `--active-bar` on the leading edge.

- `--sidebar-active` is now `var(--sidebar-accent)` (Névoa in light, Marian in dark) instead of a 10% or 18% wash of `--sidebar-primary`. Apps that override `--sidebar-active` keep their value.
- `IGRPMenuNavigation`: the active section uses `bg-accent` with the bar, and keeps `aria-current="page"`.
- `IGRPDataTable`: a selected row uses `bg-accent` (was `bg-muted`) with the bar on its first cell, besides the checked box.
- next-ui sidebar menus: the bar on the active item and on the submenu rail uses `--active-bar`. `--sidebar-primary` was 1.88:1 against the dark sidebar.
