---
"@igrp/igrp-framework-react-design-system": patch
---

The ⋯ row-actions menu of `IGRPDataTable` adapts to the pointer.

- On a touch screen (`(pointer: coarse)`) it opens as a bottom sheet (vaul), with the same actions in the same order. With a mouse it stays a dropdown. The choice follows the pointer, not the width; the server render assumes a mouse.
- In the sheet, an alert or modal action closes the sheet and then opens its own dialog.
- With 1 or 2 actions, the inline action buttons grow to 44px on a touch screen (`pointer-coarse`), from 28 or 32px.
- New `getRowLabel` prop: the ⋯ trigger is called «Ações para {name}» (new i18n key `dataTable.actionsFor`) in both presentations. Without it the trigger keeps «Abrir ações».
- `IGRPDataTableDropdownMenu` takes an optional `label` for its trigger.
- The row-actions column header, which was empty, is named «Ações» for screen readers (new i18n key `dataTable.actionsColumn`). axe flagged the empty header (`empty-table-header`).
