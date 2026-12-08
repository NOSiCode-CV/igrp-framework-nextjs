---
'@igrp/igrp-framework-react-design-system': patch
---

`IGRPTabs as="nav"`: the clicked item is forgotten as soon as the route changes. Before, going Back to the page where the click started showed that item as loading again, which pushed apps to remount the tabs with a `key` and lose keyboard focus.

`IGRPUnsavedChangesBar`: «Cancelar» and the primary button sit in one group, and the empty status text takes no width. At 375 px the primary no longer falls alone onto a second line.
