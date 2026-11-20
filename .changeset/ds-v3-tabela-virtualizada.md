---
"@igrp/igrp-framework-react-design-system": patch
---

`IGRPDataTable` takes `virtualize` for long lists: `true` or `{ maxHeight, estimateRowHeight }`.

- Only the rows in view are rendered, inside a box that scrolls (600px by default) with the header fixed at the top.
- The table announces the total with `aria-rowcount`, and each row its position with `aria-rowindex`. Both count the rows on other pages and each open detail.
- Selection, sorting and filtering still cover every row, so select-all and `onSelectionChange` count the rows that are not rendered.
- New dependency: `@tanstack/react-virtual`.
