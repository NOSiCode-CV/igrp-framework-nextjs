---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
"@igrp/template-migrator": patch
---

More fixes from the DS v3 final review.

- `IGRPDateField`: Enter after an unfinished edit no longer submits the previous date; it shows why the text is not a date. A year before 1000 is refused ("Indique o ano com 4 algarismos, p. ex. 2026.", new i18n key `dateField.year`); `01/01/0026` was read as 1926.
- `IGRPDateField`, `IGRPPhoneField` and `IGRPIdentifierField` drop the text typed, their own error and the last search result when the value is set from outside: `reset()`, `setValue()`, a new `resetKey` or a new controlled `value`.
- `IGRPAddressField` in a form: the error describes every control and marks it `aria-invalid`, and the error summary's link moves focus to the island (or the country, abroad).
- `IGRPInputPhone`: pasting into a field disabled with a reason no longer changes its value.
- Sidebar group labels (`SidebarGroupLabel`, and the next-ui menu sections and search results) use the full `--sidebar-foreground` instead of 70 % of it, which was 3.34:1 on the light sidebar.
- next-ui: the skip link, the breadcrumbs and the command-search button use the design system's focus ring (`focus-ring`) instead of a ring of their own from `--ring`.
- Branding: the editor offers `--active-bar` (the active item's bar) instead of `--sidebar-ring`, which no longer changes anything. There are still 50 tokens. A brand that already sets `--sidebar-ring` keeps the value, without effect.
- Template migration `114-outline-focus-ring`: the base layer of `src/styles/globals.css` uses `outline-focus-ring/50` instead of `outline-ring/50`. Same colour; it prepares the removal of the `--ring` alias.
