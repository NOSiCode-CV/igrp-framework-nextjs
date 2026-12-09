---
"@igrp/igrp-framework-react-design-system": patch
---

`IGRPDataTable` and `IGRPServerDataTable` now run on TanStack Table v9. The `@tanstack/react-table` peer range goes from `^8.0.0` to `^9.0.0`, so apps must install `@tanstack/react-table@^9`.

The TanStack types the design system exports (`ColumnDef`, `Row`, `Column`, `FilterFn`, `SortingState`, …) keep their v8 generics: they carry the table's feature set, now exported as `IGRPDataTableFeatures`. Code that imports them from the design system, such as `ColumnDef<Row>[]` or `createIGRPColumnHelper<Row>()`, does not change.

What can break in an app:

- Types imported straight from `@tanstack/react-table`. v9 adds the feature set as a first generic (`ColumnDef<TFeatures, Row>`). Import them from the design system instead.
- Row types that are not objects or arrays. v9 requires `TData extends Record<string, any> | Array<any>`.
- A table the app builds itself with `useReactTable`. That is the app's own v8 code; follow the TanStack v9 migration guide (`useTable` with `features`).
- `RowSelectionState` is now `Record<string, true>`. A controlled selection that stores `false` for unselected rows must drop those keys.
- `VisibilityState` is renamed `ColumnVisibilityState` in v9. The design system exports both names.

Behaviour is unchanged: sorting, filtering (including `filterFn: "auto"` and the built-in names), faceting, expansion, pagination, selection, virtualization and the mobile cards work as before.
