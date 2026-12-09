---
"@igrp/igrp-framework-react-design-system": patch
---

Migration note for DS v3 (Atlântico). Read this before updating an app. The entries above and below describe each change; this one lists what an app has to check.

**Colours and type**

- Every colour token has a new value, and `--primary` is Atlântico `#023E8A` in both themes. Review any app styling built on the old slate palette, in light and dark.
- `text-primary` used for text, links or icons is unreadable in dark (1.88:1). Use `text-link`.
- `text-destructive-foreground` on `bg-destructive` is unreadable in dark. A solid destructive fill is `bg-destructive-solid`; `--destructive` is only for error text, icons and borders.
- The active sidebar item no longer tints `--sidebar-primary`; it uses `--sidebar-accent` with a 2px `--active-bar`. An app that overrides `--sidebar-active` keeps its value.
- The type is Atkinson Hyperlegible Next and Mono, which is wider than Geist. Apply template migration `113-fonts-atkinson-hyperlegible` (or copy `src/lib/fonts.ts`), then check labels, buttons and table columns that were close to their width.

**Default behaviour**

- Focus: every component shows one ring, a 2px opaque outline with a 2px gap, and no coloured border. An app's own focus classes with `ring-ring` or `ring-primary` become `focus-visible:focus-ring`.
- Destructive: the destructive button and badge are solid red with white text.
- Fields: text fields with a label reserve a line for the error, so a form is taller even without helper text. Check fixed-height layouts and dialogs.
- `disabledReason`: where a field is disabled to explain a block, pass `disabledReason` with `disabled`.
- Identifiers and codes (NIF, CNI) with `type="number"` lose leading zeros. Use `IGRPInputText` with `inputMode="numeric"`, or `IGRPIdentifierField`.
- `IGRPForm` validates a field when it loses focus (`validationMode` defaults to `onTouched`). Pass `validationMode="onSubmit"` to keep the old behaviour. Re-validation on change now works without `reValidationMode`.
- On a failed submit, focus goes to the error summary at the top of the form, not to the first invalid field. Tests that find an error message with `getByText` now find it twice (field and summary); use `getAllByText` or scope the query to the field.
- Checkbox: `checked="indeterminate"` now shows a dash and a filled box. Inside a form, `IGRPCheckbox` keeps `"indeterminate"` until clicked.
- Switch: `IGRPSwitch` only saves on change when given `onSave`. Without it, nothing changes.
- Tables: a selected row uses `bg-accent` and the active bar instead of `bg-muted`.
- Numbers in Portuguese group thousands from four digits (1.284), in `IGRPInputNumber`, table amount cells, charts and file sizes. Snapshot and text tests that expect `1284` need updating.

**Changes after the first note**

- Checkbox, radio and switch are selected in `--control-checked`, not `--primary`: they no longer follow the entity accent. A brand that relied on its accent there will not see it.
- `IGRPDataTable` and `IGRPServerDataTable` run on TanStack Table v9. Install `@tanstack/react-table@^9`. `RowSelectionState` is now `Record<string, true>`: a controlled selection must drop the `false` keys.
- `disabledReason` is accepted only by the text fields that show it (see `ds-v3-correcoes-revisao`).
- Links are underlined in light too, not only on hover.
- The first breadcrumb shows «Início» as text instead of a house icon.
- Below 768 px buttons, fields and triggers are 44 px tall. Check toolbars and dialogs at phone width.
- `IGRPText` `weight="light"` and `IGRPChat` are deprecated.
- `IGRPDataTableFilterFaceted` changes its ARIA and `className`: tests that query it by role need checking.
- The dark `--destructive` is `#FF9787` (was `#FF9585`) and `--indigo` changed in both themes, so status text reaches 4.5:1 on a selected row. Update screenshots.
- Counts in messages (selection bar, assignment list, facet filter, list toolbar, scoped picker) group thousands («1.250»). Text tests that expect `1250` need updating.

**Aliases to be removed**

These names still work and will be removed in a later version, once the apps have migrated:

- `--ring` → `--focus-ring` (and the `ring-ring` utility → `focus-visible:focus-ring`).
- `--sidebar-ring` → `--focus-ring`.

A brand that sets `--ring` keeps the value, but it no longer changes the focus ring: the ring does not follow the brand accent. The branding editor no longer offers `--ring` or `--sidebar-ring`. Template migration `114-outline-focus-ring` moves the template's `globals.css` off `outline-ring/50`; check your own styles for `ring-ring`, `outline-ring` and `var(--ring)`.
