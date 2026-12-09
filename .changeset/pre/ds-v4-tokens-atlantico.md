---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/template-migrator": patch
---

`/tokens` ships the DS v3 palette (Atlântico) in both themes. `--primary` is Atlântico `#023E8A` with white text in light and dark. The text tokens are Basalto and Névoa, and the selection (`--accent`) is Névoa in light and Marian in dark. In dark, `--destructive` is `#FF9585` and is only for error text, icons and borders.

New tokens: `--focus-ring`, `--active-bar`, `--control-checked`, `--control-checked-border`, `--destructive-solid`, `--link`, `--shadow-raised` and `--shadow-overlay` (a 1px ring in dark), plus the radii `--radius-checkbox` (4px), `--radius-control` (6px), `--radius-inner` (10px) and `--radius-surface` (12px). `--ring` and `--sidebar-ring` are now aliases of `--focus-ring`, and no token was removed. `--font-sans` and `--font-mono` fall back to Atkinson Hyperlegible Next and Mono.

Components that used `text-primary` for text, links or icons now use `text-link`: Atlântico in light (no change) and Névoa in dark, where Atlântico on the dark background was 1.88:1. A `Select` inside an `InputGroupAddon` no longer adds its own dark tint on top of the group's.

A completed `IGRPTextList` item keeps its strike-through but no longer fades to 60 % opacity, which put Atlântico text below 4.5:1.

Every colour changes value, so check custom styling that sat on the old slate palette. Template migration `113-fonts-atkinson-hyperlegible` switches `src/lib/fonts.ts` from Geist to Atkinson Hyperlegible (weights 400 to 800).
