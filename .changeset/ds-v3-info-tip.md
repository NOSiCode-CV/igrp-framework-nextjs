---
"@igrp/igrp-framework-react-design-system": patch
---

New `IGRPInfoTip`: an «i» button next to a label with more information.

- The button is named «Mais informação sobre {label}» (new i18n key `infoTip.moreInfoAbout`, in pt, en and fr).
- Hover and focus preview the help. A click, Enter or Space pin it; Escape, a second press, a press outside or focus leaving close it. While it shows, the help is the button's description.
- Only for extra context: anything the user needs to fill the field stays in the helper text under it.
- The preview-then-pin behaviour is adapted from Astryx's InfoTip (MIT, Copyright (c) Meta Platforms, Inc. and affiliates); the notice is kept in `info-tip.tsx`.
