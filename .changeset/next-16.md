---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-auth": patch
"@igrp/framework-next-ui": patch
"@igrp/framework-next": patch
"@igrp/template-migrator": patch
---

Next.js 16 support. The `next` peer range is now `^15.5.0 || ^16.0.0`, and the packages build and test against 16.4.6. Apps on 15.5 keep working.

Template migration `115-next-16` moves the app to `next` 16.4.6 (with `@types/node` 26.6.11 and `@types/react` 19.3.3). It also renames `experimental.browserDebugInfoInTerminal` to `logging.browserToTerminal` in `next.config.ts`, adds `.next/dev/types` and `jsx: "react-jsx"` to `tsconfig.json`, and makes the middleware answer `/api/auth/session` with the preview session under auth bypass. Without that last change, on Next.js 16 in `next dev`, preview mode sent every page back to the home page right after it loaded.

`src/middleware.ts` keeps its name: Next.js 16's `proxy.ts` only runs on the Node.js runtime, and the template's middleware runs on Edge.
