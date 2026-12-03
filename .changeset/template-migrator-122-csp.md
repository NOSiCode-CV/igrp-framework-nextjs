---
"@igrp/template-migrator": patch
---

- Migration `122-csp-enforced`: the demo-v1 proxy enforces the Content-Security-Policy in production (`IGRP_CSP_ENFORCE=false` falls back to report-only), allows `blob:` image previews and uses URL entries of `NEXT_PUBLIC_ALLOWED_DOMAINS` as given.
