---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next": patch
"@igrp/framework-next-ui": patch
---

Close the gaps left by wave 2.

- `IGRPTabs as="nav"`: a clicked link is selected at once and the panel shows «A carregar {secção}…» until the route arrives; `aria-current` stays on the real page meanwhile. With `overflow="menu"`, the bar is measured and only what fits stays visible (`maxVisible` is now an upper bound); the selected item never goes into the menu.
- `IGRPLoadingState` takes `showLabel`, to show the label as text as well.
- `useIGRPLeaveGuard` also guards the browser Back button: while dirty it adds a history entry (with the App Router's state copied), and Back opens «Sair sem guardar?». Forward is not guarded.
- `AppError` (`@igrp/framework-next`) takes an optional HTTP `status`, or reads it from the wrapped error (the Access Management client's errors carry one). It goes into the digest as `<id>-<status>|<message>`; readers that split on `|` are unaffected and digests without a status are unchanged. `parsePublicDigest` returns `status`.
- `statusFromDigest` (`@igrp/framework-next-ui`) reads that status, so `IGRPSegmentError` shows the status page (for example 503 «Serviço em manutenção») for server errors raised as `AppError`.
