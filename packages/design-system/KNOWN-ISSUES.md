# Known issues: design system

## Two contrast models disagree on soft badges over the selection tint (`--accent`)

A selected row is painted with `--accent`. `src/components/horizon/__tests__/a11y-story-violations.test.tsx` checks status text on its `/5` tint over `--accent`, compositing like the browser, and passes since record 50 (dark `--destructive` #FF9787, `--indigo` retuned).

- `src/lib/tokens-contrast.test.ts` measures the same pairs lower in dark (destructive 4.04, success 4.10, warning 4.48, info 4.36, indigo 4.13) with `"accent"` in `SURFACES`, so `accent` stays out of that list.
- Both apply the same alpha formula; the gap comes from how each converts the tokens to sRGB. Neither was checked against a real browser measurement.
- To close it: measure one pair in Chromium (axe on `Components/DataTable › With Selected Rows`, dark), keep the model that matches, and drop the other.

## `IGRPInputFile` shows an icon, not the first page, for a PDF

The DS v3 spec asks the upload list for a thumbnail of each file, "the image or the first page of the PDF". Images get one; a PDF gets a document icon with its type and size.

- Left out of ticket 20 by decision of the person (19/11/2026): drawing the first page needs `pdfjs-dist` (about 1 MB), and the package has no PDF library today (`IGRPPdfViewer` uses the browser's viewer).
- When it is built: load `pdfjs-dist` with a dynamic `import()` only when a PDF is in the list, draw page 1 into a canvas at 40 px, and keep the icon as the fallback while it loads or when it fails.
