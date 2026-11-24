---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
---

Wave 2 of the canvas survey: pages and panels.

Design system:
- Page templates `IGRPListPage`, `IGRPDetailPage`, `IGRPFormPage`, `IGRPSettingsPage` and `IGRPDashboardPage`, which own the page states (loading, empty, no results, error, not found).
- `IGRPEntityHeader` (avatar or initials, h1, status, copyable identifier, metadata, actions that collapse into «Mais ações» on phones, editable title) and `IGRPInlineEdit`.
- `IGRPPageHeader` takes `meta`, a line under the title.
- `IGRPTabs as="nav"`: links with `aria-current="page"`, and `overflow="menu"` with `maxVisible` for a «Mais secções» menu. A number `badge` now renders as a badge.
- `IGRPFormDialog` and `IGRPDialogFormFooter`: «Sair sem guardar?» with `dirtyGuard`, every close blocked while pending, the reason a submit is blocked, «Criar e adicionar outro», full screen on phones.
- `useIGRPLeaveGuard`, `IGRPUnsavedChangesBar`, `IGRPFormSection`, `IGRPSettingsCard` and `IGRPSettingsNav` for long forms and settings.
- `IGRPResponsivePanel`: an inline column on large screens, a Sheet from 640px, a bottom Drawer below, from one open state.
- `IGRPActivityFeed`: recent activity with relative times and a link to the audit log.
- New catalog groups `entityHeader`, `inlineEdit`, `tabsNav`, `formDialog`, `formSection`, `settings`, `responsivePanel` and `activityFeed`.

Framework UI (`@igrp/framework-next-ui`):
- `IGRPErrorPage`: one page per HTTP status (401, 403, 404, 500, 503, unknown) with its own action, a copyable reference and focus on the title; `statusFromDigest` reads Next's HTTP fallback digests, and `IGRPSegmentError` uses it (overridable with its new `statusFromDigest` prop).
- `IGRPSessionTimeout`: a warning before the session expires after inactivity, with the countdown, «Continuar sessão» and «Terminar sessão», shared across tabs.
