---
"@igrp/igrp-framework-react-design-system": patch
---

`IGRPInputFile` with `variant="dropzone"`:
- While a file is dragged over it, the zone gives three signals: a continuous border, the selection tint (`--accent`) and "Largue para enviar". The default `inputFile.dragActive` text changes from "Solte os ficheiros aqui" to "Largue para enviar".
- Each file shows a thumbnail (images; other files show a document icon), its type and its size ("PDF · 1 MB").
- New `upload` prop: a function that sends one file, `(file, { onProgress, signal, offset }) => Promise<void>`. With it, each file starts sending as soon as it is picked and shows its progress with the time left ("64 % · faltam 12 s"), also as the bar's `aria-valuetext`. A failed file says "O envio falhou. Tente novamente." and offers "Tentar novamente" without picking it again; one failure never stops the others. Removing a file aborts its `signal`. The function type is exported as `IGRPFileUpload`.
- New `resumable` prop, for services that take chunked uploads: a failed file offers "Retomar" instead, and `upload` is called again with `offset` set to the bytes already sent.

The `Progress` primitive now passes `value` to Radix, so it has `aria-valuenow` and takes `getValueLabel` for `aria-valuetext`; it used to read as indeterminate.

The dropzone's hidden `<input type="file">` now sits next to the zone instead of inside it, so no control is nested in its `role="button"`. Clicking the zone still opens the file dialog. The zone's accessible name also includes the visible hint with the accepted types and the maximum size.
