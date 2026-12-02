---
"@igrp/igrp-framework-react-design-system": patch
---

Wave 6 of the canvas survey, round 1.

- New `IGRPChartCard`: wraps a chart with title, description, a «Gráfico | Tabela» toggle, a table alternative (also read by screen readers in chart view), and loading, empty and error states.
- New `IGRPScopedPickerDialog` (choose a scope, then items inside it; no scope shows an explanation; the confirm button says why it cannot save) and `IGRPAssignmentDialog` (already assigned rows, name filter, «Válido até», «Motivo», «1 novo · 1 já atribuído»).
- New `IGRPBrandLockup` (Horizon symbol, app name, entity emblem and name) and `IGRPEntitySwitcher` (entity menu at the top of the sidebar; just the name with one entity).
- New `IGRPAuthCardLayout`: the public 440 px card for invites, recovery and codes, with a brand and preferences bar, «Etapa n de m», and an error that takes focus.
- New token `--brand-sun` (the sun of the Horizon symbol: #5F86C6 light, Névoa dark).
- `IGRPMetricCard` and `IGRPChartCard` group thousands as the canvas does («1.283»; pt-PT `Intl` leaves 4-digit numbers ungrouped).
- `IGRPChartCard`: the recharts SVG keeps its keyboard focus but becomes an image named after the table («Gráfico «…». Os mesmos dados estão na tabela.»), so screen readers hear one line and then the table.
- `IGRPFormDialog` (and the dialogs built on it) is full screen below 768 px (was 640 px); its sizes apply from 768 px.
