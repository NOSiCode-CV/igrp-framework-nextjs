---
"@igrp/igrp-framework-react-design-system": patch
---

- `IGRPDataTable` pagination takes a `pageIndex`; `getRowLabel` names each selection checkbox.
- `IGRPCombobox`, `IGRPMultiSelect` and `IGRPFormField` take `disabledReason`; combobox options take `depth`.
- `IGRPTagInput` adds `commitOnBlur` and `splitOnPaste`; `IGRPAuthCardLayout` adds `autoFocusTitle`.
- Row actions and the entity header menu keep disabled items focusable and show `disabledReason`.
- `IGRPInputColor` honours a controlled `value` in a form; a dropzone with `onFilesChange` and no `name` is not bound to the form.
- `igrpContrastRatio` and `igrpContrastLevel` come from a server-safe module; `useIGRPLeaveGuard` handles a guard armed while another tears down.
