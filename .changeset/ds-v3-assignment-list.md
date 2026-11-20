---
"@igrp/igrp-framework-react-design-system": patch
---

New `IGRPAssignmentList`, a list to assign profiles, applications or permissions. It has two modes.

`mode="batch"` is for access: each row has a checkbox, and nothing is saved until Save.
- A `role="status"` line counts the changes waiting ("2 alterações por guardar"). Unchecking a box back to its saved state is no change.
- An optional reason field says that it goes into the audit log.
- With no changes, Save stays focusable with `aria-disabled` and says why ("Não há alterações para guardar.").
- `onSave(changes, reason)` gets `{ id, assigned }[]`. When it resolves, a toast sums up the changes ("1 ativada, 1 desativada"). When it rejects, the changes stay and the list shows "Não foi possível guardar. Tente novamente."

`mode="immediate"` is for preferences with no effect on access: each row is an `IGRPSwitch` that saves on change through `onToggle(id, assigned)`. A row is `aria-busy` with "A guardar…" while it saves, and reverts with the error on the row when saving fails.

Both modes have a search, accent-insensitive by name, and a count of what is on ("2 de 4 ativas"). The count stays hidden while `loading`, which shows "A carregar…". The list has distinct empty states for nothing to assign and for a search with no results. Long names wrap, and each row is at least 44px tall. The `IGRPAssignmentItem` and `IGRPAssignmentChange` types are exported.
