# Known issues: design system

## `IGRPDataTable` has no batch-action bar

The DS v4 spec draws a bar of batch actions over a table with selected rows, on `--muted` in dark so it stays distinct from the selected rows (`--accent`). `IGRPDataTable` has no such bar: an app that wants one builds it itself.

- Left out of ticket 04 by decision (see `docs/ds-v4/refactor/04-item-ativo-linha-selecionada.md`).
- What already holds: in dark, `--muted` (#13315C) differs from `--accent` (#1D3E85), and `src/lib/tokens-contrast.test.ts` fails if they become equal.
- When it is built: the bar uses `bg-muted`, announces the selected count in a live region and takes its strings from `src/i18n/strings.ts`.

## Status colours fall below 4.5:1 over the selection tint (`--accent`)

Since ticket 04, a selected table row is painted with `--accent` (Névoa #E8EDF7 in light, Marian #1D3E85 in dark). The status colours were tuned to 4.5:1 over `--background`, `--card` and `--sidebar` only, so text and soft badges inside a selected row can fall just short.

- Measured with the contrast model of `src/lib/tokens-contrast.test.ts` (adding `"accent"` to `SURFACES`):
  - light: `text-indigo` 4.48:1; soft badges indigo 4.31, destructive 4.00, success 4.10, warning 4.48, info 4.36;
  - dark: `text-indigo` 3.54:1; soft indigo 3.14.
- The Storybook axe reports it on `Components/DataTable › With Selected Rows` in dark: the soft «Inactive» badge (`#FF9585` on `#284285`) is at 4.47:1. The story's a11y level only warns, so the run still passes.
- Not fixed in ticket 04 because the fix changes status-colour or tint values that DESIGN.md fixes, which is a design decision.
- To close it: pick new values (or a lower soft-tint alpha) that reach 4.5:1 over `--accent` too, then add `"accent"` to `SURFACES` in the contrast test.
