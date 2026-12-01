---
'@igrp/igrp-framework-react-design-system': patch
'@igrp/framework-next-ui': patch
---

Highlighted items, motion, layers and grid from the canvas boards «Item atual e realçado», «Durações, elevação e camadas», «Tooltip» and «Forma, ícones e grelha»:

- Menu, select and command items: the highlighted item (keyboard or mouse) has a 2 px `--active-bar` bar, the `--accent` tint and weight 500. A destructive item uses `--destructive` for the bar and a 10 % tint in both themes. A checked item shows only its ✓ and weight 500, without bar or fill.
- `IGRPMenuNavigation`: the active section has a 3 px bar, weight 600 and `--foreground` text, like the app navigation.
- New tokens: `--duration-fast` (150 ms), `--duration-normal` (200 ms), `--duration-slow` (300 ms), `--ease-standard`, `--ease-move`, and the layers `--z-sticky` (10), `--z-banner` (20), `--z-overlay` (40), `--z-popover` (50) and `--z-toast` (60). Popovers, menus and tooltips animate in 200 ms; dialogs and sheets in 300 ms. Banners now sit below dialogs; toasts above everything.
- With `prefers-reduced-motion`, overlays only fade: the enter and exit transforms of `tw-animate-css` are neutralised.
- Shadows use only `--shadow-raised` and `--shadow-overlay`. Cards no longer get a shadow on hover; controls and calendars have none.
- Tooltip: `--shadow-raised`, 16 px collision padding, and `IGRPTooltip` sits 8 px from its trigger.
- Toasts sit 16 px above the fixed action bar (`--action-bar-h`).
- Sidebar: 240 px wide, 64 px collapsed, 20 px icons, and a drawer below 1024 px. `useIsMobile` takes an optional breakpoint (768 by default). The item action button is 24 px, with a 32 px hit area (44 px below 768 px).
- Dialogs: `DialogContent` and `AlertDialogContent` are 440 px wide; `IGRPModalDialogContent` sizes `sm`, `md` and `lg` are 440, 560 and 720 px.
- next-ui: the header sits on `--z-sticky`, writes its height to `--header-h` and adds it to `scroll-padding-top`. The inset content area follows the 1024 px sidebar breakpoint.
