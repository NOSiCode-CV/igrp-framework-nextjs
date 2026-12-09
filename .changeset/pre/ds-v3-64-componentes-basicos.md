---
'@igrp/igrp-framework-react-design-system': patch
'@igrp/framework-next-ui': patch
---

Basic components follow the canvas boards «Botão», «Badge e tag», «Alerta e banner», «Tooltip», «Densidade», «Marca e lockup» and «Horizonte».

- `IGRPButton`: `disabled` always means `aria-disabled`. The button keeps focus and ignores clicks and implicit form submits; a popup trigger with no `disabledReason` keeps native `disabled`. `disabledReason` opens in a tooltip after 300 ms or on focus, and below 768 px shows as text under the button. Its native `title` is gone. Loading keeps the button width. An icon-only button shows its `aria-label` in a tooltip, unless an `IGRPTooltip` already wraps it. The spinner is 14 px beside a label.
- `Button`: the text sizes use `min-height`, so the label is never cut (WCAG 1.4.12). `outline` rests on a transparent fill. `ghost` has no dark hover override. `link` is weight 500 with 4 px padding.
- `--destructive-foreground` is #FFFFFF in both themes.
- New tokens: `--radius-pill` (`rounded-pill`), and `--banner-env` / `--banner-env-foreground` (#0F2236 / #EEF3F8 in both themes).
- `IGRPBadge` wraps instead of cutting, at weight 500. `IGRPStatusBadge` adds `suspended` («Suspenso» / «Suspensa», warning) and `review` («Em análise», info). `IGRPTag` is 13 px, radius 6, with no border.
- `IGRPAlert` has a new default `variant="tint"`: an 8 % tone tint, a 35 % border, and only the icon in the tone. It also adds the `title` and `action` props. The action stacks below 768 px. `solid`, `soft` and `outline` work as before.
- `IGRPBanner`: the environment banner is Basalto in both themes, with `role="note"`. The maintenance banner has a 20 px warning icon and a new `title` prop. The close button reads «Fechar» and is 44 px below 768 px.
- Tables: cell text wraps at every width, numbers stay on one line, the truncated-cell tooltip shows two lines, and a date with the time reads «10/11/2026, 10h42».
- Brand lockup: a 3 px horizon line and a 15 px bold app name. The entity monogram without an emblem is dashed, not filled with the accent. The empty states `first-time` and `no-data` show the horizon motif in a dashed card frame (`role="status"`).
- `IGRPPageHeader` sits on a `--border` line with a 2 × 64 px `--active-bar` stroke, and the title is 24 px. `IGRPTabs` default to `underline`: 40 px tabs, weight 500, 600 when selected, and the indicator inset 8 px.
- Pagination: the current page is weight 600. MultiSelect and Combobox chips: 14 px ghost X, 8 px gaps, the label wraps.
- `formatToHex` is exported.
- next-ui: the page content is 16 px from the edge below 768 px and 24 px above, up to 1280 px wide. New `igrpCheckEntityAccent(theme, name, value)` checks an entity accent against the rule of the «Acento por entidade» board.
