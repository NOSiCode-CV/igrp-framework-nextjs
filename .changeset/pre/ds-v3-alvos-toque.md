---
"@igrp/igrp-framework-react-design-system": patch
---

Touch targets: below 768 px every button, field and trigger is 44 px (the comfortable density of the canvas), whatever the screen uses on desktop.

- `Button` (all sizes; icon sizes become 44 × 44), `Input`, `InputGroup`, `NativeSelect`, `SelectTrigger` and `Toggle` are 44 px below `md`. A `variant="link"` button stays inline text.
- Buttons inside an `InputGroupAddon` (also `IGRPButton`s placed there, as in `IGRPInputSearch` and `IGRPLookupField`) drop to 32 px inside the 44 px field.
- The `IGRPInputColor` swatch and the `IGRPTagInput` box are 44 px below `md`; the `IGRPDataTable` pagination row wraps on narrow screens.
- Desktop sizes do not change.
