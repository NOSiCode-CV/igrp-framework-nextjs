---
"@igrp/igrp-framework-react-design-system": patch
---

New `IGRPTreeView`: a navigable tree for departments, folders and other hierarchies.

- One Tab stop. Up and Down move over the visible items, Right opens an item or enters it, Left closes it or goes to its parent, Home and End jump to the ends, and Enter or Space selects.
- `tree`, `treeitem` and `group` roles; each item announces its level and its position among its siblings (`aria-level`, `aria-posinset`, `aria-setsize`).
- Open items and the selection can be controlled (`expandedIds` / `onExpandedChange`, `selectedId` / `onSelect`) or left to the tree (`defaultExpandedIds`, `defaultSelectedId`).
- The keyboard model is adapted from Astryx's TreeList (MIT, Copyright (c) Meta Platforms, Inc. and affiliates); the notice is kept in `tree-view.tsx`.
