---
"@igrp/igrp-framework-react-design-system": patch
---

New `IGRPDateField`: a date typed by hand as dd/mm/aaaa, with the slashes added as you type. The calendar is a help behind a button named "Escolher data, {date in full}", with weeks starting on Monday; picking a day writes it and returns focus to the field. Under the field, the date in full ("terça-feira, 10 de novembro de 2026") confirms what was typed.

When the field is left, an impossible date says why ("Novembro tem 30 dias.", "O mês vai de 1 a 12.", "Escreva a data como dd/mm/aaaa."), and so does a date outside `min` and `max` ("Indique uma data a partir de 01/01/2026."). After that first error the field re-checks on every change.

The value is ISO 8601 (`2026-11-10`), or `null` when empty or not a valid date. It binds to `IGRPForm` by `name`, and takes `value`/`defaultValue`/`onValueChange` outside a form, plus `helperText`, `error`, `required`, and `disabled` with `disabledReason`. `IGRPDatePicker` and `IGRPDatePickerInputSingle` are unchanged.
