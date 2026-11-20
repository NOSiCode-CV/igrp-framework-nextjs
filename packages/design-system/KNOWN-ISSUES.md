# Known issues: design system

## `IGRPDataTable` has no batch-action bar

The DS v4 spec draws a bar of batch actions over a table with selected rows, on `--muted` in dark so it stays distinct from the selected rows (`--accent`). `IGRPDataTable` has no such bar: an app that wants one builds it itself.

- Left out of ticket 04 by decision (see `docs/ds-v3/refactor/04-item-ativo-linha-selecionada.md`).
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

## `IGRPInputFile` shows an icon, not the first page, for a PDF

The DS v3 spec asks the upload list for a thumbnail of each file, "the image or the first page of the PDF". Images get one; a PDF gets a document icon with its type and size.

- Left out of ticket 20 by decision of the person (19/11/2026): drawing the first page needs `pdfjs-dist` (about 1 MB), and the package has no PDF library today (`IGRPPdfViewer` uses the browser's viewer).
- When it is built: load `pdfjs-dist` with a dynamic `import()` only when a PDF is in the list, draw page 1 into a canvas at 40 px, and keep the icon as the fallback while it loads or when it fails.
