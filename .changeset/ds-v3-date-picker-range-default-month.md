---
"@igrp/igrp-framework-react-design-system": patch
---

`IGRPDatePickerRange`: `defaultMonth` works again when no range is selected. The picker passed `value?.from` in its place, so the calendar opened on today's month and ignored the prop.
