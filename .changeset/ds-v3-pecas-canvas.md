---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-types": patch
"@igrp/framework-next-ui": patch
---

New pieces from the canvas «Identidades v3» that had no component.

- `IGRPListToolbar`, `IGRPListToolbarSearch` and `IGRPListToolbarSelect`: the row above a list, with a search field that takes the free space and filter selects that read «Departamento: Todos».
- `IGRPMetricGrid` and `IGRPMetricCard`: the dashboard metric row (first metric 2fr, the others 1fr) and its card, with a label link, a 700 tabular value (40px with `emphasis`), a muted caption and an optional sparkline (`trend`).
- `IGRPAttentionCard`: rows of what needs the user now, each with a muted icon, the text and an action link.
- `IGRPShortcutsCard`: frequent tasks as full-width outline buttons, left aligned.
- `IGRPDataTableCellLink` takes `description`: a 12px muted second line under the link.
- Column `meta.numeric`: the header and cells are right aligned with `tabular-nums`.
- Sidebar counters: `IGRPSidebarDataArgs.menuBadges` (`@igrp/framework-next-types`) maps a menu `code` to a number or text, and `@igrp/framework-next-ui` shows it as a pill beside that top-level item (`IGRPTemplateMenus` also takes it as `badges`). The app computes the values; Access Management does not send them.
