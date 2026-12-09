---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
---

Open DS v3 design decisions, settled on 30/11/2026, and the pending canvas items.

- `Button` default size: horizontal padding 16 px (`px-4`, was 14 px).
- `IGRPDataTable` header cell: 40 px high with 14 px padding (was 38/12); still 13 px/600 in `--muted-foreground`.
- Active navigation item: the left bar is 3 px (was 2 px), on top-level items and on the submenu rail; weight stays 600. The selected table row keeps its 2 px bar.
- `Button` pressed state: outline and ghost use the new token `--muted-active` (`--muted` 70 % + `--input`); destructive keeps the hover fill; link keeps the hover underline.
- `IGRPInputFile`: rejected files are rows of the list, with the catalog message and a remove button; the X of a row that is uploading is «Cancelar envio de {nome}» (new key `inputFile.cancelUpload`) and aborts it; an upload failure is announced with `role="alert"`; the drop zone hover uses the `--foreground` border. `rejectedAlertTitle` is deprecated and no longer shown.
