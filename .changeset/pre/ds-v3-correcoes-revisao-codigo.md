---
"@igrp/igrp-framework-react-design-system": patch
---

Fixes from the code review of DS v3 against its tickets and the canvas.

- `IGRPCurrencyField` inside `IGRPForm`: leaving the field with a text that is not an amount (or above the new `max`) no longer submits the previous amount. New props `readOnly` and `max` (in centavos); the field shows the unit «CVE».
- The error step of `IGRPWizard` and `IGRPMultiStepFormHeader` uses `bg-destructive-solid`: white text on the dark `--destructive` was near 2:1.
- `SidebarMenuButton` and `SidebarMenuSubButton` no longer set `aria-current="page"` from `isActive`: the link inside carries it, so a folder with an active child is no longer announced as the current page. `SidebarRail` uses the standard focus ring.
- Tokens: the dark `--destructive` is `#FF9787` (was `#FF9585`) and `--indigo` changes in both themes, so status text on its tint reaches 4.5:1 over a selected row. New `--primary-active` for the pressed primary button.
- Counts in messages are grouped by thousands («1.250») in the bulk bar, `IGRPAssignmentList`, `IGRPFacetFilter`, `IGRPListToolbar` and the scoped picker. `igrpFormatMessage` takes an optional `locale` for that.
- `IGRPAssignmentList`: a failed save is announced (`role="alert"`), and in batch mode the whole row toggles the checkbox.
- `NativeSelect`: disabled and `aria-disabled` look muted, without opacity (a blocked `IGRPAddressField` level now looks blocked).
- `IGRPTreeView` with actions renders the `treegrid` on a `<div>`; `IGRPEntitySwitcher`'s name starts with the visible entity name; the `IGRPInputColor` sample no longer counts as page text.
- `Switch`: 36×20 with a 14 px thumb, a muted track with an `--input` border when off, muted when disabled (no opacity), border-only error.
- `Button`: `sm` padding 12 px; `lg` 44 px tall, 20 px padding, 16 px text; the outline variant loses its border when disabled. `IGRPButton` `loading` keeps its colour and sets `aria-busy`; new `disabledReason` (with `disabled`) keeps the button focusable and explains the block.
- Date, number and phone fields sit on `--card`; `readOnly` has its own look (`IGRPDateField` gains `readOnly`). `IGRPPhoneField` country selector: radius 6, no shadow, border-only error, new `priorityCountries` (CV, PT, US, FR, NL, SN first).
- `IGRPInputFile`: rejected files get catalog messages («Tem 12 MB; o máximo é 5 MB.»), drag uses `--control-checked-border`, disabled is muted, errors draw a solid destructive border, «Carregado» is announced, phones show only the «Escolher ficheiro» button, and a form is not submitted while files are uploading. The progress bar is named «Progresso do envio de {nome}» again.
- Data table: the row actions ⋯ is a 32 px target (44 px below 768 px) with the focus ring; the virtualised table's sticky header pads the scroll box so a focused row is never hidden, and is static below 480 px of height; an unselected row no longer gets `data-state="false"`.
- `IGRPInfoTip` button is 24 px (44 px target below 768 px). `IGRPTimestamp` writes the time as «10h42» in Portuguese.
