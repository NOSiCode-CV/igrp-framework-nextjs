---
"@igrp/igrp-framework-react-design-system": patch
---

Numbers in Portuguese are written with a dot between thousands, also with four digits (1.284; 1.234.567,5). This covers every number the package formats: `IGRPInputNumber` with `formatOptions`, the amount cells of `IGRPDataTable`, chart values and tooltips, and file sizes. Other languages keep their own format. While a formatted `IGRPInputNumber` has focus, it shows the number with the locale's decimal mark (`12,55` instead of `12.55`); a lone dot that is not followed by three digits is still read as the decimal mark.

New `IGRPMoney` shows an amount in escudos as it is written in Cabo Verde: `cents={1250050}` shows 12.500$50, on one line, with tabular figures and negatives after a minus sign. A screen reader hears "12.500,50 escudos", not the cifrão. `size="lg"` is a large figure, 32px and 24px below 768px. `showEuros` adds the value in euros at the fixed rate, for information.

New `IGRPCurrencyField` is a field for an amount in escudos. It is typed as a number (12500,50), shows 12.500$50 once left, and its value is a whole number of centavos (`null` when empty). Its accessible name ends in "em escudos". It binds to `IGRPForm` by `name`, and takes `helperText`, `error`, `required`, and `disabled` with `disabledReason`.

`IGRPDataTable` amount cells with `currency="CVE"` render through `IGRPMoney`.
