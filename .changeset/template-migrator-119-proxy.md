---
"@igrp/template-migrator": patch
"@igrp/framework-next-auth": patch
---

- Migration `119-middleware-to-proxy`: demo-v1 renames `src/middleware.ts` to `src/proxy.ts` (Next.js 16 `proxy` convention, Node.js runtime). A changed `src/middleware.ts` is kept with a warning.
- `@igrp/framework-next-auth` docs and comments name `proxy.ts` instead of `middleware.ts`. No API change.
