---
"@igrp/igrp-framework-react-design-system": patch
---

Small fixes to match the DS v3 canvas.

- `IGRPInputFile` (dropzone): file rows use the `--border` border; a rejected image shows an image icon; «Carregado» is a success badge with a dot; an upload failure says where it stopped, «Falhou a {percent} %. O ficheiro continua aqui.» (new key `fileUpload.failedAt`).
- `IGRPInputPhone`: the country list is 300 px wide, never wider than the screen.
- `Button` `link` variant: the underline is 2 px on hover and when pressed.
