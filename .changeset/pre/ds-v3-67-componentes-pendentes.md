---
'@igrp/igrp-framework-react-design-system': patch
'@igrp/framework-next-ui': patch
---

Leftovers of the canvas boards «Botão», «Tooltip», «Horizonte» and «Acento por entidade».

- `IGRPButton`: with the `disabledReason` tooltip open, the reason is now read once. The reason text under the button leaves `aria-describedby` while the tooltip, which carries the same text, is open.
- `IGRPButton`: a popup trigger (menu, select) with `disabledReason` no longer opens. Pointer down and the Enter, Space and arrow keys are cancelled, as the click already was.
- `IGRPPageHeader`: the 2 × 64 px horizon stroke now starts under the title, also with a back button.
- Tooltips wait 300 ms everywhere: the collapsed sidebar's tooltips (`SidebarMenuButton`), and the hover preview of `IGRPInfoTip`. A click on the InfoTip still pins it at once, and focus still opens it at once.
- next-ui: `IGRPNestedProviders` no longer sets the app-wide tooltip delay to 0, so every `IGRPTooltip` in an app opens after 300 ms.
- next-ui: the sidebar wrapper in `IGRPRootProvidersFull` sits on `--z-sticky` instead of `z-45`, so a dialog's overlay now covers the sidebar.
- next-ui, **behaviour change for Application Center brands**: `igrpBrandingToCss` (and so `IGRPBrandingStyle`) emits only the entity accent: `--primary` in light, `--primary` and `--link` in dark. Each value must pass `igrpCheckEntityAccent` (4.5:1 contrast). Every other Token in a Brand, and any accent that fails the check, has no effect any more. The stored Brand is not changed: `igrpParseBranding` still returns every Token, so the data stays as it was. `IGRP_BRANDING_CORE_TOKENS`, the editor catalog, now lists only `--primary` and `--link` (dark only).
