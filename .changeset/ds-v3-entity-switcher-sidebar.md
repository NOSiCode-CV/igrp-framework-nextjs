---
'@igrp/framework-next-ui': patch
'@igrp/framework-next': patch
---

Sidebar: entity switcher at the top (DS `IGRPEntitySwitcher`). `IGRPTemplateSidebar` and `IGRPSidebarDataProvider` take `entities`, `currentEntityId`, `onEntityChange`, `entityHref(entityId, pathname)` and `entityHrefTemplate` (`{entity}` and `{path}` placeholders, built by the new `igrpBuildEntityHref`). A switch calls `onEntityChange`, then navigates with `router.push` to the built URL. The new part `IGRPSidebarEntitySwitcher` follows the collapsed state. Without entities the sidebar is unchanged. `IGRPLayoutSidebar` takes the serialisable ones: `entities`, `currentEntityId`, `entityHrefTemplate`. Opening «Início» when the page does not exist in the other entity stays with the app.
