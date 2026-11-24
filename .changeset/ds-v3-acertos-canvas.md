---
"@igrp/igrp-framework-react-design-system": patch
---

Row click, rich-text editor and chat, after the canvas «Identidades v3» review.

- `IGRPDataTable` takes `onRowClick(row)`. Rows become focusable with the focus ring drawn inside the row; a click or Enter/Space on the row calls it, while clicks on links, buttons, checkboxes and menus inside the row stay theirs.
- `IGRPRichTextEditor`: the editor box looks like the other fields (6px radius, `--input` edge, card background, no shadow). With an error, the focus ring is the destructive colour; disabled, it is muted instead of half transparent.
- Rich-text content: links use the DS link look (`link-underline`: 1px underline, 3px away, at 45% of the link colour), weight 400.
- `IGRPChat`, `IGRPChatProps` and `IGRPChatMessage` are deprecated. Build chat UIs in the app; the component will be removed in a later release.
