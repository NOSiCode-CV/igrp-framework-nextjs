---
"@igrp/igrp-framework-react-design-system": patch
---

Wave 3 of the canvas survey: the data table.

- `IGRPDataTable` bulk actions: `bulkActions` shows a bar while rows are selected («{n} selecionados de {total}», the actions with destructive ones last, «Limpar seleção»). `onAction(rows)` may resolve to `{ failed }`: failed rows stay selected and the bar says how many were not changed; a rejection keeps the selection and shows the catalog error. «Selecionar todos os {total}» selects every row (client data) or calls `selectAllMatching.onSelectAll()` (server data).
- `IGRPDataTable` shows a shadow on each side of the scroll box that hides columns.
- `IGRPDataTable mobile`: `"scroll"` (default; the box is now a named region you can scroll with the keyboard), `"cards"` (each row as a card below 640px, with `rowTitle`, `meta.mobileLabel` and `meta.mobileStatus`) or `"priority"` (`meta.priority` 3 hides below `lg`, 2 below `md`). With `"cards"`, the server renders both and CSS picks; after hydration only the visible one renders. With `virtualize`, the cards are virtualized too (`estimateCardHeight`).
- New types `IGRPBulkResult`, `IGRPDataTableBulkAction`, `IGRPDataTableSelectAllMatching`, `IGRPDataTableMobile`.
- `IGRPFacetFilter`: a faceted filter that works without a table, with counts, «Limpar filtro», «N selecionados» from 3 values, a bottom drawer on touch screens, and `searchable` (a search that ignores case and accents).
- `IGRPDataTableFilterFaceted` is now an adapter over `IGRPFacetFilter`: the list is `aria-multiselectable` with `aria-selected` options (was `aria-checked`), `showFilter` is its search, and `className` styles the trigger instead of the options.
- New catalog groups `dataTableBulk`, `dataTableMobile` and `facetFilter`.
