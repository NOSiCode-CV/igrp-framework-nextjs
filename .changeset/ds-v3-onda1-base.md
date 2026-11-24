---
"@igrp/igrp-framework-react-design-system": patch
---

Wave 1 of the canvas survey: the base pieces used on almost every screen.

- `IGRPEmptyState`: why there is nothing to show and the next step, in four kinds (`first-time`, `no-results`, `done`, `no-data`). The action is full width on phones.
- `IGRPLoadingState`: the one way to show loading. A spinner (14, 20 or 32px) or skeletons shaped like a list, table, detail, tree or cards, with «A carregar {objeto}…» in a status region. Nothing shows for the first 300ms; after 10s, a message and «Cancelar».
- `IGRPInlineError`: a request that failed in a section or dialog, as an alert, with «Tentar novamente» («A tentar…» while it runs), a reference and folded technical detail.
- `IGRPDataTable`: `loading` (+ `loadingLabel`), `error` (above the table; loaded rows stay) and `emptyState` (replaces the bare «not found» row).
- `IGRPAlertDialog`: `confirmText` for typed confirmation (the action stays `aria-disabled` until the code matches exactly; Copy button; mismatch shown after leaving the field) and `reason` (`"optional"` or `"required"`) for the audit log. `onAction` now receives `{ reason }`.
- `IGRPStatusBadge`: platform entity states (`active`, `inactive`, `pending`, `expired`, `deleted`, `error`, `success`, `warning`) with tone, catalog label (masculine or feminine), dot and text; `statusMap` for the app's own states; an unknown state reads «—».
- `IGRPRowActions`: a row's ⋯ menu outside the data table, named «Ações para {name}», destructive actions last, disabled actions with their reason, a direct button when only one action is visible, and a bottom sheet on touch screens.
- `IGRPListToolbar` slots: `search`, `filters` (in a drawer below `sm`), `activeFilterCount` + `onClearFilters`, `viewToggle`, and `resultCount` / `totalCount` / `countNoun` («3 de 18 clientes» in a status region).
- New catalog groups `loadingState`, `inlineError`, `confirmDialog`, `status` and `listToolbar` in pt, en and fr.
