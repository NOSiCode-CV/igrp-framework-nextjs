---
"@igrp/igrp-framework-react-design-system": patch
---

Canvas deviations fixed.

- `IGRPAuditLog variant="page"` is now a data table (Data, Ação, Utilizador, Entidade, Resultado), cards below 640 px, «Ver alterações» in a dialog, `filterSummary` with a «Período e filtros» toggle (closed by default) and `onClearFilters`. New event field `result: "success" | "denied"`.
- `IGRPCaseFile`: history as a 360 px column from 1280 px, a «Histórico» sheet from 1024 to 1280 px, and the last tab below 1024 px; `historyHref` shows «Ver na auditoria».
- `IGRPDataTable`: `meta.mobileTitle` picks the card title column (default: the first column).
