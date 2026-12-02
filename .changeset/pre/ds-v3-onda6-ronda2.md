---
"@igrp/igrp-framework-react-design-system": patch
---

Wave 6 of the canvas survey, round 2.

- New `IGRPAuditLog` (events grouped by day, «Ver alterações», export, load more; `variant` entity or page) and `IGRPChangeDiff` (before/after per field).
- New `IGRPSplitView` (list and detail side by side from 1024 px) and `IGRPWorkQueue` (keyboard listbox, Enter opens, opening an unassigned item claims it, held items are locked).
- New `IGRPCaseFile`, `IGRPCaseFileNotes` (read-only notes, append-only) and `IGRPCaseFileDocuments`.
- New `IGRPReceipt` (printable A4 proof with QR, grouped verification code and the number on every printed page; `variant="verification"` for the public check) and `IGRPQRCode` (inline SVG). New dependency `qrcode` 1.5.4.
- New `IGRPSortableList` and `igrpMoveItem`: reorder with native drag, the keyboard (Space, arrows, Esc, announced) or the row menu, no drag library.
- `IGRPTreeView`: per-row actions (treegrid with Shift+F10), counts, reorder among siblings (menu and Alt+↑/↓), loading and empty states.
- New tokens `--paper` and `--ink` (white and Basalto in both themes) for what is printed or scanned.
- `Tabs`: inactive triggers use `text-muted-foreground` (was `text-foreground/60`, 4.27:1 on the page background).
