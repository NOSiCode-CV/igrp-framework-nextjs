---
"@igrp/igrp-framework-react-design-system": patch
---

Fixes from the DS v3 final review.

- `IGRPCurrencyField`: Enter in the field submits the amount just typed. Before, the amount reached the form only when the field was left, so Enter submitted the previous one. When the text is not an amount, Enter shows the error and does not submit.
- `IGRPAssignmentList` in `batch` mode: a box changed while Save is running stays waiting for the next Save. Before, a successful save discarded it.
- `IGRPAssignmentList` in `immediate` mode: a switch hidden by the search and shown again keeps its saved state. Before, it went back to the value it was loaded with, while the count showed the saved one.
