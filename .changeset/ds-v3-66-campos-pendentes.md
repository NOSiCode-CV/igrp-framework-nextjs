---
"@igrp/igrp-framework-react-design-system": patch
---

Fields: the rest of the "Campo" board, and fixes to the fixed action bars.

- A disabled field without `disabledReason` now shows neither its help nor its error in every Horizon field, inside a form too: combobox, multi-select, tag input, colour, file (both variants), the date pickers (single, multiple, range, input-single), date field, date and time, number, escudos, identifier, phone, select, checkbox, switch, radio group, input with add-on, lookup and rich-text editor. `aria-describedby` no longer points at the hidden text.
- `IGRPFormField` accepts `disabled` (also sets `data-disabled` on the form item) and `labelClassName`.
- The help text of `IGRPInputColor` and of the multiple and range date pickers is 13 px with 1.4 line height, like every other field.
- `IGRPSwitch`: a failed `onSave` is said in the row's `role="status"` (polite) instead of an alert, and is still the switch's description. The row label has weight 400, with and without a form.
- `IGRPCurrencyField` gets `showEuro`: under a valid amount it shows "≈ 113,37 € ao câmbio fixo de 110,265." in place of the helper text (new key `currencyField.euros`, in pt, en and fr). It uses the same conversion as `IGRPMoney`.
- `--action-bar-h`: with two fixed bars mounted it holds the taller one and is cleared only when the last one unmounts. Below 480 px of height, where the bars are static, it is 0, so scrolling and toasts no longer reserve the bar's height.
