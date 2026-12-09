---
'@igrp/igrp-framework-react-design-system': patch
---

- `IGRPIdentifierField` with `documentType="cni"` keeps the sex letter M/F of the CNI number (DL 19/2014, art. 15.º) instead of dropping it, so a real CNI can be searched.
- The maintenance `IGRPBanner` is no longer a live region (`role="status"` removed): it is on the page from the start.
- A disabled `IGRPForm` hides the help and error of every field in it, like a disabled field does.
