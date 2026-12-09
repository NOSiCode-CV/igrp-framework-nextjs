---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
---

The app shell and page header follow the canvas «Identidades v3».

- Sidebar (`@igrp/igrp-framework-react-design-system`):
  - padding 14px 10px, with 12px between the header and each group (8px sides when collapsed to icons);
  - `SidebarMenuButton` default size is 36px tall, padding 0 10px, 10px gap, 18px icons, weight 600 when active; items are 2px apart;
  - `SidebarMenuBadge` is a round pill on muted, 12px/600 in the foreground colour.
- `IGRPPageHeader`: the title is 22px in the foreground colour (was `text-link`), letter-spacing -0.01em; the description is muted, 2px below; actions align to the bottom of the title block.
- `@igrp/framework-next-ui`:
  - the header bar is a 52px row with 20px side padding, on the card colour, with muted text and icon buttons;
  - the breadcrumb is 14px; the first crumb shows its label as text instead of a house icon, and the current page is weight 500. The pt-PT label is now «Início» and the fr label «Accueil»;
  - the active menu item is weight 600 with a full-height bar;
  - `<main>` has 20px 24px 24px padding and lays its children out as a column with a 16px gap;
  - the header avatar is 30px with 12px/600 initials in the foreground colour and no shadow;
  - the sidebar's app header is 32px tall with a 20px picture and the app name in bold. The app description line is gone.
