---
"@igrp/framework-next-ui": patch
"@igrp/framework-next": patch
---

Idle session timeout, mounted by the framework. Set `sessionTimeout: { idleMinutes?, warnSeconds?, logoutUrl? }` in the config passed to `igrpBuildConfig` and `IGRPRootLayout` mounts `IGRPManagedSessionTimeout`: «Continuar sessão» refreshes the session with `update()`; expiry is a full logout (`logoutUrl`, default `/logout`, which also ends the identity provider's session, so a live SSO session cannot sign the person straight back in). `logoutUrl` must be a path in the app. Off by default and never mounted in preview mode. `IGRPSessionTimeout` now saves a form draft on expiry (`draftKey` + `getDraft`, or `useIGRPSessionDraft` for the framework-mounted one; read it back with `igrpReadDraft`, remove it with `igrpClearDraft`) and announces the time left at 2 min, 1 min and 30 s in a polite live region (new catalog key `sessionTimeout.announce`).
