---
"@igrp/igrp-framework-react-design-system": patch
---

Text fields keep a line under them for the error, so nothing below moves when an error appears. This covers `IGRPInputText`, `IGRPTextarea`, `IGRPInputPassword`, `IGRPInputUrl`, `IGRPInputNumber`, `IGRPInputTime`, `IGRPInputPhone`, `IGRPInputSearch`, and every field that renders `IGRPFieldDescription` (`IGRPCombobox`, `IGRPMultiSelect`). Fields with a label are 20px plus one gap taller than before, even with no helper text. A field without a label, such as a search box next to a button, reserves nothing and shows its message only when there is one.

`FieldError` and `FormMessage` show an error icon before the message. The icon is hidden from screen readers, and the message is still linked to the control by `aria-describedby`.

These fields accept `disabledReason`, used together with `disabled`. With a reason, the control is `aria-disabled` and read-only instead of `disabled`: it stays in the tab order, and the reason replaces the helper text and is linked by `aria-describedby`. Without a reason, `disabled` behaves as before.

`Input` and `Textarea` keep the theme's colours when the browser autofills them (`--card` background, `--foreground` text), instead of the browser's light blue.

For identifiers and codes such as a NIF, use `IGRPInputText` with `inputMode="numeric"`, not `type="number"`, which drops leading zeros and changes the value on scroll.
