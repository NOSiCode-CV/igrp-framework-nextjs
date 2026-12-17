---
"@igrp/igrp-framework-react-design-system": patch
---

- The data-table pager groups numbers and names the items (`itemNoun`), adds first/last page buttons (`showFirstLast`) and disables itself while a page loads (`pending`, `paginationPending` on `IGRPServerDataTable`).
- `IGRPOtpField` forwards `autoFocusTitle`, `eyebrow`, `steps` and `current` to its card.
- `useIGRPLeaveGuard` returns `disarmThen(navigate)`, which navigates only after the trap is gone.
- `IGRPRowActions` takes `triggerVariant`; the entity header's ⋯ is outlined like the actions beside it.
