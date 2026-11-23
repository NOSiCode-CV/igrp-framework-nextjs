---
"@igrp/igrp-framework-react-design-system": patch
---

Buttons, fields and choice controls follow the canvas «Identidades v3».

- `Button`: radius 6px (`rounded-control`) at every size. The default size has 14px side padding and an 8px gap between icon and text, with or without an icon.
- `Button` `outline` variant: card background and `--input` edge in both themes, no shadow.
- `Input`, `InputGroup`, `Textarea`, `SelectTrigger`, `NativeSelect` and `InputOTP`: radius 6px, card background in both themes, no shadow. `SelectTrigger` and `NativeSelect` have 12px side padding. An `InputGroup` leading addon sits 12px in, 8px from the text.
- An invalid `InputGroup`, `SelectTrigger`, `NativeSelect`, `InputOTP` or `RadioGroupItem` shows only the destructive edge, with no 3px halo, like `Input` already did.
- `Checkbox` and `RadioGroupItem`: card background when unchecked. The check and minus marks are drawn with a 3px stroke.
- `IGRPLink` and the `Button` `link` variant draw the focus ring with a 3px radius.
- `IGRPInputText`, `IGRPInputTextarea` and `IGRPInputTime` no longer paint the page colour over the field. The `IGRPInputText` icon is muted.
