---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
---

- A drawer moves keyboard focus inside when it opens (vaul defaulted `autoFocus` to false, so Tab walked the page behind it).
- Below 768 px, `as="nav"` tabs, the copy button, `Toggle size="lg"`, the page back link and the breadcrumb home link keep the 44 px touch target.
