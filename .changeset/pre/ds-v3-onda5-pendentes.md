---
"@igrp/igrp-framework-react-design-system": patch
---

Wave 5 follow-ups.

- New `IGRPWizard`: the controlled wizard shell from the canvas, with no form: `steps` by `id`, `current`, `onStepChange` (completed steps), `orientation` (`auto` / `vertical` / `horizontal`, compact «Etapa n de m» below `md`), `stepErrors`, and `footer` with `back`, `cancel` and `next` (`pending` / `pendingLabel`, or a Promise). Focus moves to the step title when the step changes.
- `IGRPAvatar` initials: first and last name («Ana Maria Lopes» → «AL», was «AM»), and a 1–2 letter word stays whole («AL» → «AL», was «A»). `igrpGetInitials` keeps a 1–2 letter word whole too. `status`, `badgeColor` and `iconColor` are now optional in the type.
- `IGRPTaskCard` uses `IGRPAvatar`.
