---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/template-migrator": patch
---

DS v3 decisions of 22/11/2026.

- Font weights go from 400 to 800 (800 only in the main heading). Template migration `113-fonts-atkinson-hyperlegible` now also loads 800. `IGRPText` `weight="light"` is deprecated and renders at 400; the add-on select's group label is no longer 300.
- Checkbox (checked and partial), radio and switch are selected in the new `--control-checked` colour instead of `--primary`: Atlântico in light and Névoa in dark, whatever the entity accent. The check mark, the radio dot and the switch thumb use the new `--control-checked-foreground` (white in light, `#040F20` in dark). In dark, a checked control is now light instead of Atlântico, and the checked radio's edge goes from about 1.9:1 to 3:1 or more.
- Links are underlined in dark: `IGRPLink` (default `underline="hover"`) and the `link` button variant. New token `--link-underline` (`none` in light, `underline` in dark) and utility `link-underline`.
