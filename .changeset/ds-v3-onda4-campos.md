---
"@igrp/igrp-framework-react-design-system": patch
---

Wave 4 of the canvas survey: fields and controls.

- New `IGRPSecretField` (a secret shown once: masked, «Mostrar» and «Copiar» apart, Copy copies the full value), `IGRPCodeField` (a verification code in one field, `one-time-code`, strips separators on paste, resend countdown), `IGRPIconPicker`, `IGRPSegmentedControl` (2 to 4 exclusive options), `IGRPCount` («99+», hidden at 0), `IGRPTag` (removable value) and `IGRPTagInput` (free tags), and `IGRPBreadcrumb` (path outside the app chrome, «…» on narrow screens).
- `IGRPCombobox`: `loading`, `loadError` («Tentar novamente») and `emptyMessage` (default «Sem resultados para «…».»).
- `IGRPDatePickerRange`: `presets`, `confirm` («Cancelar» / «Aplicar período»), `holidays` and `countBusinessDays`. It now shows two months from `md` up and starts the week on Monday; pass `numberOfMonths` or `weekStartsOn` to change that.
- Date pickers: the default `dateFormat` is now `dd/MM/yyyy` (was `dd-MM-yyyy`) in single, typed, multiple and range pickers; the typed field's placeholder reads «dd/mm/aaaa» from the catalog. Pass `dateFormat` to keep another pattern.
- Calendar: day, month and week labels read the catalog (new group `calendar`), so screen readers no longer hear «Today» and «selected» in English.
- `IGRPInputColor`: `contrastWith` shows the live contrast ratio and level, with `onContrastChange`; `igrpContrastRatio` and `igrpContrastLevel` are exported.
- `IGRPBanner`: `variant="environment"` (`test`, `staging`, `training`; sticky, cannot be dismissed) and `variant="maintenance"`; `message` is now optional and `children` overrides the text.
- Toasts: the same `id` shown again while visible updates a «2×» counter instead of stacking, and is not read again.
- `IGRPDataTable` bulk bar: no `try/catch` around optional chaining, so the React Compiler compiles it.
- Catalog: new groups `secretField`, `codeField`, `tag`, `tagInput`, `iconPicker`; new keys in `combobox`, `datePicker`, `inputColor`, `banner` and `toast`; `breadcrumb.label` is now «Caminho».
