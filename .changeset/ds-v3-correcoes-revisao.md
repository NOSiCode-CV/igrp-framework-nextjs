---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
---

Fixes from the DS v3 review.

- `disabledReason` is now accepted only by the text fields that show it: `IGRPInputText`, `IGRPTextarea`, `IGRPInputPassword`, `IGRPInputUrl`, `IGRPInputNumber`, `IGRPInputTime`, `IGRPInputPhone` and `IGRPInputSearch`. It is no longer on `IGRPInputProps`. Before, `IGRPSelect`, `IGRPCheckbox`, `IGRPSwitch` and the other fields accepted it and ignored it. The new `IGRPDisabledReasonProps` type holds the prop.
- A field disabled with a reason is left out of the form data, like a disabled field, and Enter in it no longer submits the form.
- In dark, the border of an invalid field is solid `--destructive`. At 50 % it fell under 3:1 against the card. This covers button, checkbox, native select, radio group, select, switch, textarea, the phone country selector and the radio option cards.
- `IGRPInputUrl`: with the protocol selector focused, the focus ring is drawn on the whole field. Before, a second ring was drawn on the selector, inside the field.
- `IGRPCopyTo`'s "copied" icon and the next-ui loading spinner use `--link`. `--primary` is 1.9:1 on the dark page.
- Branding: the editor's core tokens no longer offer `--ring`, which is now an alias of `--focus-ring` and the focus ring does not follow the brand. They offer `--destructive-solid` instead, the fill of the destructive button, since `--destructive` no longer colours it. There are still 50 tokens. A brand that already sets `--ring` keeps the value, but it has no effect on the design system.
