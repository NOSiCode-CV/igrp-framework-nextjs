# @igrp/framework-next

## 0.3.0-next.9

### Patch Changes

- Updated dependencies [759e5ed]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.5
  - @igrp/framework-next-ui@0.3.0-next.9

## 0.3.0-next.8

### Patch Changes

- Updated dependencies [51be192]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.4
  - @igrp/framework-next-ui@0.3.0-next.8

## 0.3.0-next.7

### Patch Changes

- Updated dependencies [c67ddcb]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.3
  - @igrp/framework-next-ui@0.3.0-next.7

## 0.3.0-next.6

### Patch Changes

- 3063ba5: - Header controls (theme switcher, notifications, language, settings) and breadcrumb links keep the design system's 44 px touch target below 768 px; they were forced to 24 px (settings 16 px).
- Updated dependencies [3063ba5]
  - @igrp/framework-next-ui@0.3.0-next.6

## 0.3.0-next.5

### Patch Changes

- Updated dependencies [87fe36b]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.2
  - @igrp/framework-next-ui@0.3.0-next.5

## 0.3.0-next.4

### Patch Changes

- Updated dependencies [1c2acb2]
  - @igrp/igrp-framework-react-design-system@0.3.0-next.1
  - @igrp/framework-next-ui@0.3.0-next.4

## 0.3.0-next.3

### Patch Changes

- Updated dependencies [666e6e3]
  - @igrp/framework-next-ui@0.3.0-next.3

## 0.3.0-next.2

### Patch Changes

- Updated dependencies [02e715a]
  - @igrp/framework-next-ui@0.3.0-next.2

## 0.3.0-next.1

### Patch Changes

- Updated dependencies [8feb46d]
  - @igrp/framework-next-auth@0.3.0-next.1
  - @igrp/framework-next-types@0.3.0-next.1
  - @igrp/framework-next-ui@0.3.0-next.1

## 0.3.0-next.0

### Patch Changes

- - The DS v3 packages are published as `0.3.0-next.*` under the `next` tag. `latest` stays on `0.2.0-beta.*`.
- 6e3829e: Sidebar: entity switcher at the top (DS `IGRPEntitySwitcher`). `IGRPTemplateSidebar` and `IGRPSidebarDataProvider` take `entities`, `currentEntityId`, `onEntityChange`, `entityHref(entityId, pathname)` and `entityHrefTemplate` (`{entity}` and `{path}` placeholders, built by the new `igrpBuildEntityHref`). A switch calls `onEntityChange`, then navigates with `router.push` to the built URL. The new part `IGRPSidebarEntitySwitcher` follows the collapsed state. Without entities the sidebar is unchanged. `IGRPLayoutSidebar` takes the serialisable ones: `entities`, `currentEntityId`, `entityHrefTemplate`. Opening «Início» when the page does not exist in the other entity stays with the app.
- 571c57b: Close the gaps left by wave 2.
  
  - `IGRPTabs as="nav"`: a clicked link is selected at once and the panel shows «A carregar {secção}…» until the route arrives; `aria-current` stays on the real page meanwhile. With `overflow="menu"`, the bar is measured and only what fits stays visible (`maxVisible` is now an upper bound); the selected item never goes into the menu.
  - `IGRPLoadingState` takes `showLabel`, to show the label as text as well.
  - `useIGRPLeaveGuard` also guards the browser Back button: while dirty it adds a history entry (with the App Router's state copied), and Back opens «Sair sem guardar?». Forward is not guarded.
  - `AppError` (`@igrp/framework-next`) takes an optional HTTP `status`, or reads it from the wrapped error (the Access Management client's errors carry one). It goes into the digest as `<id>-<status>|<message>`; readers that split on `|` are unaffected and digests without a status are unchanged. `parsePublicDigest` returns `status`.
  - `statusFromDigest` (`@igrp/framework-next-ui`) reads that status, so `IGRPSegmentError` shows the status page (for example 503 «Serviço em manutenção») for server errors raised as `AppError`.
- 4dd4e88: Next.js 16 support. The `next` peer range is now `^15.5.0 || ^16.0.0`, and the packages build and test against 16.4.6. Apps on 15.5 keep working.
  
  Template migration `115-next-16` moves the app to `next` 16.4.6 (with `@types/node` 26.6.11 and `@types/react` 19.3.3). It also renames `experimental.browserDebugInfoInTerminal` to `logging.browserToTerminal` in `next.config.ts`, adds `.next/dev/types` and `jsx: "react-jsx"` to `tsconfig.json`, and makes the middleware answer `/api/auth/session` with the preview session under auth bypass. Without that last change, on Next.js 16 in `next dev`, preview mode sent every page back to the home page right after it loaded.
  
  `src/middleware.ts` keeps its name: Next.js 16's `proxy.ts` only runs on the Node.js runtime, and the template's middleware runs on Edge.
- 571c57b: Idle session timeout, mounted by the framework. Set `sessionTimeout: { idleMinutes?, warnSeconds?, logoutUrl? }` in the config passed to `igrpBuildConfig` and `IGRPRootLayout` mounts `IGRPManagedSessionTimeout`: «Continuar sessão» refreshes the session with `update()`; expiry is a full logout (`logoutUrl`, default `/logout`, which also ends the identity provider's session, so a live SSO session cannot sign the person straight back in). `logoutUrl` must be a path in the app. Off by default and never mounted in preview mode. `IGRPSessionTimeout` now saves a form draft on expiry (`draftKey` + `getDraft`, or `useIGRPSessionDraft` for the framework-mounted one; read it back with `igrpReadDraft`, remove it with `igrpClearDraft`) and announces the time left at 2 min, 1 min and 30 s in a polite live region (new catalog key `sessionTimeout.announce`).
- Updated dependencies
- Updated dependencies [29d5624]
- Updated dependencies [9ad1667]
- Updated dependencies [16cc76e]
- Updated dependencies [38085f4]
- Updated dependencies [335f11c]
- Updated dependencies [7c426ca]
- Updated dependencies [409ac58]
- Updated dependencies [c50b9bd]
- Updated dependencies [ff78aaf]
- Updated dependencies [4bad854]
- Updated dependencies [15a2a1b]
- Updated dependencies [a9cc1b3]
- Updated dependencies [9f2009b]
- Updated dependencies [b07080c]
- Updated dependencies [8e32137]
- Updated dependencies [4e5e8e2]
- Updated dependencies [fc58da8]
- Updated dependencies [2395c89]
- Updated dependencies [b75fc6b]
- Updated dependencies [f18d5b3]
- Updated dependencies [c060cba]
- Updated dependencies [dbc363b]
- Updated dependencies [e867264]
- Updated dependencies [17bd9c8]
- Updated dependencies [2383535]
- Updated dependencies [7d3be92]
- Updated dependencies [5893bff]
- Updated dependencies [6e3829e]
- Updated dependencies [bb9f2cd]
- Updated dependencies [106b9c9]
- Updated dependencies [f0e33db]
- Updated dependencies [cc6eb6f]
- Updated dependencies [d2dc5af]
- Updated dependencies [8e05b81]
- Updated dependencies [67246a6]
- Updated dependencies [d0c8f39]
- Updated dependencies [2786f3f]
- Updated dependencies [bdabed1]
- Updated dependencies [c1340d8]
- Updated dependencies [2395c89]
- Updated dependencies [b693c80]
- Updated dependencies [f47162f]
- Updated dependencies [571c57b]
- Updated dependencies [2adbeee]
- Updated dependencies [ff41a2d]
- Updated dependencies [dc26210]
- Updated dependencies [d277a53]
- Updated dependencies [6e3829e]
- Updated dependencies [ccc9c36]
- Updated dependencies [1970364]
- Updated dependencies [1970364]
- Updated dependencies [1970364]
- Updated dependencies [1970364]
- Updated dependencies [1970364]
- Updated dependencies [2ba5a60]
- Updated dependencies [17bd9c8]
- Updated dependencies [a1ac107]
- Updated dependencies [9abe304]
- Updated dependencies [1078d1d]
- Updated dependencies [08fc0cb]
- Updated dependencies [f1ed5f3]
- Updated dependencies [3544907]
- Updated dependencies [ee758b6]
- Updated dependencies [84f2d28]
- Updated dependencies [e97bc37]
- Updated dependencies [2d0c50a]
- Updated dependencies [0255696]
- Updated dependencies [92f9848]
- Updated dependencies [9937b6e]
- Updated dependencies [0205405]
- Updated dependencies [4dd4e88]
- Updated dependencies [571c57b]
  - @igrp/framework-next-auth@0.3.0-next.0
  - @igrp/framework-next-types@0.3.0-next.0
  - @igrp/igrp-framework-react-design-system@0.3.0-next.0
  - @igrp/framework-next-ui@0.3.0-next.0

## 0.2.0-beta.25

### Patch Changes

- 0dce2cc: `@igrp/framework-next-auth/providers` exports `isIgrpAuthBypass(env?)` and `isPreviewModeEnabled(env?)`, the one definition of "auth is bypassed" (preview mode or `AUTH_PROVIDER=none`). `@igrp/framework-next`'s `isIgrpAuthBypass` and next-auth's own session callbacks now use it instead of their own copies. Behaviour is unchanged.
- 7f1ad42: Package and build fixes from a review of each package's build:
  
  - `@igrp/framework-next`: `next-intl` is now a peer dependency (`^4.16.1`), not a pinned dependency. The root layout mounts next-intl's provider and the app calls its hooks, so both must use one copy; a version mismatch used to install two and lose the context. Apps already depend on `next-intl`.
  - `@igrp/framework-next-ui`: `lucide-react` is now a peer dependency, as in the design system. The unused `clsx` and `class-variance-authority` dependencies are removed.
  - `@igrp/framework-next-auth`: every `exports` entry has a `default` condition, so resolvers without the `import` condition (`require()` of ESM, CommonJS test runners) find it.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`, `@igrp/framework-next`: no `.d.ts.map` files in the package. They pointed at `src/`, which is not published.
  - `@igrp/template-migrator`: the build clears `dist/` first, so files from older builds are no longer published. `yaml` moves to `devDependencies`: only the build scripts use it.
- 82a22d3: Permission checks no longer fail after the access token expires. When the per-request store holds no token (a Server Action, a page rendered in parallel with its layout, or a seed written after an `await`), `igrpGetClaims` used to decode the session cookie, which is not refreshed during a render, so an expired token made gated sections disappear and `igrpAssertAuthorize` throw. `withIGRPAuth` now registers its `serverSession` process-wide (`registerIGRPServerSession` / `readIGRPServerSessionAccessToken` in `@igrp/framework-next-auth/session-store`), and the claims fallback reads the refreshed token through it, sharing the session read and refresh of the same request. Without a registered instance, or when that read fails, it decodes the cookie as before. No consumer change.
- 9880ce4: `@igrp/framework-next` now depends on `next-intl` 4.16.1, and pins `@igrp/platform-access-management-client-ts` and `server-only` to exact versions. `@igrp/framework-next-i18n` now depends on `@formatjs/icu-messageformat-parser` 3.5.23.
- 8a8cc80: `igrpEnsureAccessClientConfig(seed?)` is the one way to fill the per-request Access Management store. With a seed (`{ token, baseUrl?, timeout?, locale? }`) it applies it, `baseUrl` defaulting to `IGRP_ACCESS_MANAGEMENT_API`; without one it recovers the token from the session cookie, as before. `IGRPLayoutFull` and the header and sidebar data providers use it, and its doc comment holds the ordering rules. `igrpSetAccessClientConfig` is still exported.
- f77fd3b: Two fixes from the 2026-11-25 audit:
  
  - `fetchMenusAction` rejects an `appCode` that is not a valid application code (letters, digits and underscores, 2 to 64 characters) with `MENUS_LOAD_FAILED`, before any Access Management call. Before, a value such as `../../admin/x?q=` reached another AM endpoint with the user's token.
  - Branding cache: a fetch records the time it started, not the time it returned, so a brand save made during the fetch still triggers a refetch. `igrpInvalidateBranding` also discards a fetch that is already running, so it cannot write the old brand back.
- 8a8cc80: `@igrp/framework-next-auth/session-store` exports `readIGRPSessionToken(cookies, env?)`: decodes this app's session token from a cookie jar without the `withIGRPAuth` instance, choosing the scoped or stock cookie from the jar. `@igrp/framework-next`'s access-token recovery in Server Actions now calls it instead of keeping its own copy of the cookie lookup. Behaviour is unchanged.
- 5a2166c: Deprecated, because the framework does not use them: `igrpBuildQueryString` (use `URLSearchParams`), `IGRPGlobalLoading` (use `IGRPTemplateLoading` from `@igrp/framework-next-ui`) and the `./client` entry with `useLayoutData` (call `useRouter().refresh()`). They are removed in a later release.
- a6af114: An `IgrpError` with a machine-stable `code` (`/^[A-Z][A-Z0-9_]*$/`) now sets `digest` to `<id>|<code>`, the `AppError` digest shape. Next keeps a digest the error already has, so a server-thrown `IgrpError` keeps its code on the client in production. The message and context never go into the digest. `parsePublicDigest(digest)` returns a new `code` field and reads a code-shaped public part as `code`, not `message`. New export `encodePublicCodeDigest(code)` from `./app-error`. The reference an error screen shows for an `IgrpError` is now this generated id, not Next's hash.
- 7f1ad42: In production, `IGRPRootLayout` no longer rebuilds and validates the Access Management sync plan on every request once a sync has succeeded. The config is fixed for the process, and that sync proved it valid. In development the plan is still validated on every request, so an edited config still fails fast after a hot reload.
- Updated dependencies [c412dea]
- Updated dependencies [0dce2cc]
- Updated dependencies [7f1ad42]
- Updated dependencies [82a22d3]
- Updated dependencies [f8b345c]
- Updated dependencies [f8b345c]
- Updated dependencies [ea46503]
- Updated dependencies [78722bc]
- Updated dependencies [1f7ab30]
- Updated dependencies [f5605ac]
- Updated dependencies [2a01f0d]
- Updated dependencies [4ad6a06]
- Updated dependencies [a6af114]
- Updated dependencies [f77fd3b]
- Updated dependencies [f77fd3b]
- Updated dependencies [f77fd3b]
- Updated dependencies [c5939b7]
- Updated dependencies [82a22d3]
- Updated dependencies [f31585e]
- Updated dependencies [fda3c7e]
- Updated dependencies [7f1ad42]
- Updated dependencies [7b43f45]
- Updated dependencies [8342c98]
- Updated dependencies [d83c90f]
- Updated dependencies [f77fd3b]
- Updated dependencies [c73287e]
- Updated dependencies [f77fd3b]
- Updated dependencies [8a8cc80]
- Updated dependencies [a6af114]
- Updated dependencies [8a8cc80]
- Updated dependencies [5a2166c]
- Updated dependencies [602f415]
- Updated dependencies [7f1ad42]
- Updated dependencies [c5939b7]
- Updated dependencies [c5939b7]
- Updated dependencies [c5939b7]
- Updated dependencies [a6af114]
- Updated dependencies [82a22d3]
- Updated dependencies [f77fd3b]
- Updated dependencies [7f1ad42]
- Updated dependencies [7b43f45]
- Updated dependencies [f5605ac]
- Updated dependencies [c412dea]
- Updated dependencies [9976eba]
  - @igrp/framework-next-auth@0.2.0-beta.12
  - @igrp/framework-next-ui@0.2.0-beta.23
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.18
  - @igrp/framework-next-types@0.2.0-beta.12

## 0.2.0-beta.24

### Patch Changes

- 515f41a: In auth-bypass (preview) mode the framework server actions (`fetchMenusAction`, `fetchCurrentUserAction`, …) now return `{ ok: false, code: 'AUTH_BYPASSED' }` when no Access Management credentials are configured, instead of logging an error on every call. `IGRPActionErrorCode` gains `'AUTH_BYPASSED'`, with messages in the pt, en and fr catalogs.
- a85c4b3: Layout composition. Old props keep working and are marked `@deprecated`.

  - `IGRPLayoutFull` takes `header`, `sidebar` (`null` for none), `toaster` and `contentClassName`. `IGRPLayoutHeader` and `IGRPLayoutSidebar` are the server pieces to pass there, with slots, labels, fallbacks or a composition of next-ui parts. `showSidebar`, `headerSlots`, `breadcrumbs` and `breadcrumbRouteLabels` on `IGRPLayoutFull` are deprecated.
  - The header palette gets serializable commands built on the server from the menus the sidebar already fetches.
  - `layoutData` can supply `getMenus`, `getUser` and `getApps`. When it does, the layout uses them and does not branch on preview mode. `igrpGetLayoutMenus(config)` returns the same menus for app code.
  - `IGRPRootLayoutProviders` renders what `IGRPRootLayout` puts inside `<body>`, for apps that own their `<html>`. `IGRPRootLayout` takes `bodyClassName` and `themeProps`.
  - `IGRPLayoutBlank` takes `toaster`.

  `IGRPLayoutHeader` takes `paletteCommands={false}` to skip building the palette from the menus. `IGRPLayoutFull` warns in development when `header` is given together with the deprecated `headerSlots`, `breadcrumbs` or `breadcrumbRouteLabels` (or `sidebar` with `showSidebar`), which are then ignored.

- e877055: `igrpGetLayoutMenus` caches per request on `layoutData`, `appCode` and `previewMode` instead of on the config object. A page that builds its own config, or passes a copy, now shares the layout's menu fetch instead of calling `layoutData.getMenus` again.
- 8c833b6: Performance fixes for the server layouts:

  - The sidebar fetches `getSidebarData()` at the same time as the Access Management calls, instead of before them. The root layout resolves the locale and the branding together.
  - The sidebar client component only receives the app and menu fields it reads. Menu `roles` and app `departments` are no longer sent to the browser.
  - New optional `i18n.clientNamespaces`: when set, `IGRPRootLayout` sends only those top-level message namespaces (plus `i18n`) to the browser. When unset, the whole catalog is sent, as before.
  - `IGRPGlobalLoading` takes an optional `name`. With it, the loading fallback shows at once without an Access Management call.
  - The startup sync is no longer scheduled on every request once it has succeeded. The Access Management client is created once per request instead of once per call.

- 3e0400e: `igrpResetAccessClientConfig()` now clears the stored `locale` along with the token, base URL and timeout. A kept locale made `igrpEnsureAccessClientConfig()` skip reading the request's `IGRP_LOCALE` cookie and `Accept-Language`, so the Access Management API answered in the previous locale.
- Updated dependencies [cdec6f6]
- Updated dependencies [cdec6f6]
- Updated dependencies [cdec6f6]
- Updated dependencies [30a1530]
- Updated dependencies [515f41a]
- Updated dependencies [7085b88]
- Updated dependencies [a85c4b3]
- Updated dependencies [1b55409]
- Updated dependencies [96be066]
- Updated dependencies [8c833b6]
- Updated dependencies [515f41a]
- Updated dependencies [8c833b6]
- Updated dependencies [a85c4b3]
- Updated dependencies [a85c4b3]
- Updated dependencies [1590c79]
- Updated dependencies [1590c79]
- Updated dependencies [515f41a]
- Updated dependencies [a85c4b3]
- Updated dependencies [1590c79]
- Updated dependencies [96be066]
- Updated dependencies [af459de]
- Updated dependencies [5bb0ab8]
- Updated dependencies [8c833b6]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.17
  - @igrp/framework-next-auth@0.2.0-beta.11
  - @igrp/framework-next-types@0.2.0-beta.11
  - @igrp/framework-next-ui@0.2.0-beta.22

## 0.2.0-beta.23

### Patch Changes

- 6271fe4: `igrpBuildConfig` requires `appCode` again only when `syncAccess` is on and preview is off. An app without `IGRP_APP_CODE` gets the sidebar's own `IGRP_APP_CODE_MISSING` error instead of `global-error` on every route, `/login` included. `getDisplayableErrorMessage` no longer returns a raw `error.message` in production.

  `IGRPLayoutFull` restores the sidebar open state from the `sidebar_state` cookie the design-system sidebar writes on toggle. An explicit `defaultSidebarOpen` still wins; with neither, the sidebar opens.

- 53feae2: - Branding: a freshness cookie that changes on every request now triggers at most one refetch per 5 s per process, instead of keeping a `getGlobalConfiguration` call in flight continuously.
  - `igrpGetClaims` and the Server Action session gate now call `igrpAssertAuthBypassAllowed()` before honouring an auth bypass, so a production build with `IGRP_PREVIEW_MODE=true` or `AUTH_PROVIDER=none` fails closed even when `instrumentation.ts` does not call the guard.
  - `igrpBuildConfig` now requires a non-blank `appCode` whenever preview mode is off, not only when `syncAccess` is on, matching the sidebar's `IGRP_APP_CODE_MISSING` check.
  - Removed deprecated exports: `IGRPLayout` / `IGRPLayoutArgs` (use `IGRPLayoutFull` / `IGRPLayoutFullArgs`), `igrpResetAccessClient` (use `igrpResetAccessClientConfig`), and the no-op server actions `revalidateMenusAction` / `revalidateAppsAction` (use `router.refresh()`).
- Updated dependencies [6271fe4]
- Updated dependencies [53feae2]
- Updated dependencies [6271fe4]
- Updated dependencies [6271fe4]
- Updated dependencies [53feae2]
- Updated dependencies [6271fe4]
- Updated dependencies [6271fe4]
- Updated dependencies [53feae2]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.16
  - @igrp/framework-next-auth@0.2.0-beta.10
  - @igrp/framework-next-types@0.2.0-beta.10
  - @igrp/framework-next-ui@0.2.0-beta.21

## 0.2.0-beta.22

### Patch Changes

- 40741f7: An app can now enforce a nonce-based Content-Security-Policy: the theme boot script next-themes inlines in the HTML carries the request's nonce.

  - `@igrp/framework-next`: `IGRPRootLayout` takes an optional `nonce` prop and passes it to the providers. The app reads it from the request (the `x-nonce` header its middleware sets) in its own root layout.
  - `@igrp/framework-next-ui`: `IGRPNestedProviders` takes an optional `nonce` prop and passes it to `IGRPThemeProvider`. Without it nothing changes.

- Updated dependencies [40741f7]
  - @igrp/framework-next-ui@0.2.0-beta.20

## 0.2.0-beta.21

### Patch Changes

- Updated dependencies [2c6b197]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.15
  - @igrp/framework-next-ui@0.2.0-beta.19

## 0.2.0-beta.20

### Patch Changes

- Updated dependencies [b8416ce]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.14
  - @igrp/framework-next-ui@0.2.0-beta.18

## 0.2.0-beta.19

### Patch Changes

- Updated dependencies [fbfe3bb]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.13
  - @igrp/framework-next-ui@0.2.0-beta.17

## 0.2.0-beta.18

### Patch Changes

- Updated dependencies [012c0bc]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.12
  - @igrp/framework-next-ui@0.2.0-beta.16

## 0.2.0-beta.17

### Patch Changes

- Updated dependencies [612c6a4]
- Updated dependencies [7e19a20]
- Updated dependencies [6e83c1f]
- Updated dependencies [cc094df]
- Updated dependencies [f3a0836]
- Updated dependencies [9ad547a]
- Updated dependencies [085f2e4]
- Updated dependencies [67a1af8]
- Updated dependencies [cdda07f]
- Updated dependencies [431d491]
- Updated dependencies [60aace1]
- Updated dependencies [5e57d6b]
- Updated dependencies [6c46541]
- Updated dependencies [a92baf1]
- Updated dependencies [01b6fc8]
- Updated dependencies [2ee2b3b]
- Updated dependencies [f6d746e]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.11
  - @igrp/framework-next-ui@0.2.0-beta.15

## 0.2.0-beta.16

### Patch Changes

- Updated dependencies [3a658e4]
- Updated dependencies [27bad4f]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.10
  - @igrp/framework-next-ui@0.2.0-beta.14

## 0.2.0-beta.15

### Patch Changes

- 78203e2: A 401 from Access Management now redirects to `/login?reason=session_ended` so the app can clear its local session, and a 403 renders `forbidden()` instead of looping through sign-in.
- b69b1f9: Requires `@igrp/platform-access-management-client-ts` `^0.2.0-beta.21`, which adds `sessions.checkSession()` and removes `sessions.initializeSession()` and `sessions.rotateSession()` (both always failed: 404 and 501). `igrpGetAccessClient()` no longer wraps `rotateSession` with a warning, since the method is gone; `closeSession()` still warns that it is not a logout.
- 0c721ca: Token recovery in Server Actions and Route Handlers no longer falls back to another co-hosted app's session cookie.
- b69b1f9: A tab that regains focus now asks Access Management whether its session is still alive, so an idle tab notices a session that ended elsewhere (a logout cascade, an admin kill) before the user acts on stale data.

  - `@igrp/framework-next`: new server action `igrpCheckAccessSession()` in `./actions`, returning `{ valid, reason }`. It answers `valid: true` under auth bypass, with no session, and on any failure, so an AM outage never signs users out. `IGRPRootLayout` passes it to the providers (not in preview mode).
  - `@igrp/framework-next-ui`: `IGRPSessionWatcher` and `IGRPNestedProviders` take an optional `checkSession` prop. On `visibilitychange` to visible, at most once per 60 s, a `valid: false` goes to `/login?reason=session_ended`: a session AM only evicted (`SESSION_LIMIT_EXCEEDED`) comes back through silent sign-in, a real logout (`USER_LOGOUT`) shows the form. Without the prop the watcher behaves as before.

- Updated dependencies [b69b1f9]
- Updated dependencies [238a10f]
- Updated dependencies [9c0c540]
- Updated dependencies [b69b1f9]
- Updated dependencies [e17dadb]
- Updated dependencies [648978e]
- Updated dependencies [436ff0e]
  - @igrp/framework-next-types@0.2.0-beta.9
  - @igrp/framework-next-auth@0.2.0-beta.9
  - @igrp/framework-next-ui@0.2.0-beta.13
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.9

## 0.2.0-beta.14

### Patch Changes

- d2bf2d9: Locale switcher: when `onChanged` fails after a persisted (session-first) change, roll the profile and cookie back to the previous locale and skip the refresh instead of refreshing into the old session locale. `igrpRunLocaleChange` takes an optional `previous` locale; without it the old behaviour is kept.

## 0.2.0-beta.13

### Patch Changes

- 4f8d960: `igrpAssertAuthBypassAllowed()` throws while `IGRP_PREVIEW_MODE=true` or `AUTH_PROVIDER=none`, unless `IGRP_ALLOW_AUTH_BYPASS_IN_PRODUCTION=true`; any `NODE_ENV` other than `development` or `test` counts as production. Call it from `register()` in `instrumentation.ts`: the throw makes Next log the error and answer every request with 500. `isIgrpAuthBypass()` now accepts a quoted `AUTH_PROVIDER` (`"none"`), like the other bypass checks.

## 0.2.0-beta.12

### Patch Changes

- Updated dependencies [654da38]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.8
  - @igrp/framework-next-ui@0.2.0-beta.12

## 0.2.0-beta.11

### Patch Changes

- 993b7aa: igrpSyncLocaleCookie honours x-forwarded-proto, like igrpSetLocale (new igrpIsSecureRequest; the x-forwarded-proto check is case-insensitive).
- 2f1d497: Chrome copy for IGRP_I18N_CONFIG_INVALID; a compile-time check keeps the chrome codes equal to IgrpErrorCode.
- Updated dependencies [2f1d497]
  - @igrp/framework-next-ui@0.2.0-beta.11

## 0.2.0-beta.10

### Patch Changes

- 69b8875: Fix i18n format helpers: date-only strings keep their calendar day in any zone, `igrpFormatDateTime` accepts `dateStyle`/`timeStyle`, and relative time promotes a rounded value that fills the next unit.
- c5a6bdf: i18n follow-ups:

  - `IGRPRootLayout` without `config.i18n` now reads the `IGRP_LOCALE` cookie on the server. When it names a platform locale, the layout mounts that language's built-in design-system and chrome catalogs and sets `<html lang>` to its default region. Design-system strings no longer stay Portuguese while the chrome switches, and the chrome no longer flashes Portuguese before hydration. The root layout now calls `cookies()` on that path, so the route renders dynamically.
  - New `igrpLastFormatLocale()` in `@igrp/framework-next/i18n/client` returns the format locale `IGRPIntlProvider` last rendered with. `global-error.tsx` uses it to give `<html lang>` the deployment's region (`IGRP_FORMAT_LOCALES`), which it can't read itself.

- 63fb4c0: i18n: ignore `undefined` chrome overrides (object-valued ones such as `errorCodes` apply again), render impossible date-only strings like `2026-02-31` as empty, mark the locale cookie Secure on https origins without a proxy header, key the message-merge cache by default locale, and announce a failed language change in a status region.
- 36e4760: Server Actions and Route Handlers now send `Accept-Language`. `igrpEnsureAccessClientConfig` seeds the access-client locale from the `IGRP_LOCALE` cookie, then the request's `Accept-Language` header.
- 5e3ebdb: i18n of the remaining server-side user text:

  - `ActionResult` failures from `@igrp/framework-next/actions` carry a machine-stable `code` (`IGRPActionErrorCode`: `SESSION_INVALID`, `MENUS_LOAD_FAILED`, `USER_LOAD_FAILED`, `APPS_LOAD_FAILED`, `APP_LOAD_FAILED`). Show users the next-intl message `errors.actions.<code>`, which the framework messages translate in pt, en and fr; `error` keeps its pt-PT text for logs.
  - `AppError` without a `publicMessage` no longer encodes a Portuguese default into `digest`, so the error boundary shows its own translated generic copy.
  - `getDisplayableErrorMessage(error, fallback?)` takes the copy to fall back to; the default stays pt-PT.

- 6cfc2ec: `IGRPGlobalLoading` reads its text from the framework message catalog (`common.actions.loading`, new `common.actions.loadingApp`), so it follows the active locale. In an app without `config.i18n` it uses the built-in copy for the `IGRP_LOCALE` cookie's language instead of throwing.
- 2e48ad1: `IGRPIntlProvider` passes the resolved time zone to the design-system i18n provider.
- 0eba839: README: note that without `config.i18n` the chrome follows the locale cookie while design-system strings stay pt.
- Updated dependencies [4f76619]
- Updated dependencies [6cfc2ec]
- Updated dependencies [729823c]
- Updated dependencies [9b77c9c]
- Updated dependencies [5f4709e]
- Updated dependencies [2e48ad1]
- Updated dependencies [18dfab2]
- Updated dependencies [6cfc2ec]
- Updated dependencies [0eba839]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.7
  - @igrp/framework-next-ui@0.2.0-beta.10

## 0.2.0-beta.9

### Patch Changes

- ea9709b: - **Breaking (types):** remove the fields deprecated one release ago — `IGRPConfigArgs.layoutMockData`, `.showLanguageSelector`, `.loginUrl`, `.logoutUrl`, `.showSettings`; `IGRPSidebarDataArgs.showPreviewMode`; and the types `IGRPMockDataAsync`, `IGRPMockData`, `IGRPConfigurationType`, `IGRPRoleUserArgs`, `IGRPGlobalConfigurationArgs`, `IGRPFileUrlArgs`, `IGRPResourceType`, `IGRPResourceItem`, `IGRPResourceArgs` (import the AM ones from `@igrp/platform-access-management-client-ts`). `IGRPConfigArgs.layoutData` is now required.
  - `igrpBuildConfig` / `igrpResolveLayoutDataSource` no longer fall back to `layoutMockData`; a config that still sets it fails validation with a hint to rename it to `layoutData`.
- Updated dependencies [9da2fa9]
- Updated dependencies [ea9709b]
- Updated dependencies [ea9709b]
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.6
  - @igrp/framework-next-auth@0.2.0-beta.8
  - @igrp/framework-next-ui@0.2.0-beta.9
  - @igrp/framework-next-types@0.2.0-beta.8

## 0.2.0-beta.8

### Patch Changes

- 8727ccf: Add the organization branding loader with a per-process cache, `igrpBrandingMetadata`, `igrpResolveRequestBranding` and `igrpInvalidateBranding`. The root layout applies the Brand only when `branding.enabled` is true.
- 7ea73f6: i18n: the format helpers take the platform time zone — `igrpFormatDate` / `igrpFormatDateTime` gain a `timeZone` parameter and `useIGRPFormat()` applies `i18n.timeZone` (carried by `IGRPIntlProvider` and `useIGRPLocaleInfo().timeZone`; `IGRPIntlTestProvider` takes `timeZone`), so server and client render the same markup. New `igrpFormatRelativeTime(value, now, formatLocale)` and `useIGRPFormat().formatRelativeTime` (Intl.RelativeTimeFormat, largest fitting unit) replace next-intl's banned `useFormatter`. `igrpSetLocale` rethrows Next control flow (`redirect()`, `forbidden()`) thrown by `persistLocale` instead of answering 500, and `persistLocale` may resolve `false` to report that nothing was saved (no session), which surfaces as `persisted: false`. `IGRPLocaleSwitcher`'s `onChanged` receives `(locale, persisted)` so an app calls next-auth `update({ locale })` only when the profile was written. `IGRPIntlTestProvider` merges messages over a `defaultLocale` (default `pt`), giving tests the production fallback.
- 7b5f04d: i18n runtime as subpath entries: `./i18n` (Edge-safe config, `igrpDefineI18n`, `igrpPickLocale`, `igrpSyncLocaleCookie`, format helpers), `./i18n/server` (`igrpResolveLocale`, `igrpCreateRequestConfig`, `igrpSetLocale`, catalog selection), `./i18n/client` (`IGRPIntlProvider`, `IGRPLocaleSwitcher`, `useIGRPFormat`, `useIGRPLocaleInfo`), `./i18n/messages` (generic `common`, `i18n`, `errors` namespaces and the layered merge) and `./i18n/testing` (`IGRPIntlTestProvider`). `igrpBuildConfig({ i18n })` makes `IGRPRootLayout` resolve the locale, mount the providers and set `<html lang>` to the format locale; `IGRPLayoutFull` seeds `Accept-Language` on framework API calls. Apps without `i18n` are unchanged. New dependencies: `next-intl`, the design system (already transitive).
- 40bcb17: - `@igrp/framework-next-auth`: in production, warn once when a session is written without a session store. That is fine for one replica on its own domain. With several replicas, concurrent refreshes replay refresh tokens and Access Management revokes the session. With several apps on one domain, the cookies overflow proxy header limits. Never fires in development or at the Edge.
  - `@igrp/framework-next`: `igrpGetAccessClient().sessions.rotateSession()` and `.closeSession()` warn on first use. `/api/session/rotate` closes the calling app's session and opens a replacement no token is bound to, so it logs the app out. `/api/session/close` is not a logout: it clears no cookie, keeps the SSO session and revokes no token. Both still call through.
  - Migration 59: `.env.example` documents `IGRP_SESSION_STORE_URL` as required with more than one replica or on a shared domain, and recommends `IGRP_SESSION_MAX_AGE=28800`, Access Management's absolute session lifetime.
- Updated dependencies [8727ccf]
- Updated dependencies [8727ccf]
- Updated dependencies [c9accaa]
- Updated dependencies [98a54c8]
- Updated dependencies [7ea73f6]
- Updated dependencies [8368794]
- Updated dependencies [8a7a3f6]
- Updated dependencies [40bcb17]
  - @igrp/framework-next-types@0.2.0-beta.7
  - @igrp/framework-next-ui@0.2.0-beta.8
  - @igrp/igrp-framework-react-design-system@0.2.0-beta.5
  - @igrp/framework-next-auth@0.2.0-beta.7

## 0.2.0-beta.7

### Patch Changes

- a34131c: Two fixes for apps that share a domain.

  **`igrpDeleteAuthCookies()` only deletes the calling app's cookies.** It matched every cookie whose name contained `next-auth.session-token`. A basePath app's logout page also receives the app-center's `Path=/` cookie, so it deleted that too. The center then looked signed out while its session at the authorization server stayed active and unrevoked, and apps under other paths were not touched at all. It now expires the app's current cookie at its basePath, plus the app's own pre-scoping names (through `staleAuthCookies`) at `/`. A new `{ sweepStockNames }` option lets a root-path app also clear its stock-named orphan. Signing out of other apps is the authorization server's job (single logout).

  **No introspection before refresh.** The jwt callback called `/oauth2/introspect` with the refresh token before every refresh. The refresh already reports a revoked or expired token (`invalid_grant`), so this only added an IdP round trip. It was also a second way to present a rotated-out refresh token, which Access Management treats as reuse (`token_type_hint=refresh_token`) and answers by revoking the session. `introspectOidcToken` stays exported from `./oidc`.

- dc06bd0: Add an optional server-side session store, so the session cookie stays a few hundred bytes instead of 3–4 KB.

  Apps on one domain share the browser's cookie jar, and a root-path app's cookie (`Path=/`) reaches every app. An app center plus one app pushed the `Cookie` header past nginx's default 8 KB, and the ingress answered `400 Request Header Or Cookie Too Large` for the whole domain (`demoigrp.nosi.cv`, 2026-10-13).

  - New entry `@igrp/framework-next-auth/session-store`: the `IGRPSessionStore` interface, `configureIGRPSessionStore` (register from `instrumentation.ts`, Node runtime only), `createMemorySessionStore`, and `decodeIGRPSessionToken` for direct `getToken` calls. `withIGRPAuth` also accepts a `sessionStore` option.
  - With a store, the cookie holds a random session id plus `expiresAt` / `error` / `forceLogout`. The tokens are stored encrypted with `NEXTAUTH_SECRET`. Sign-out deletes the entry. A failed refresh does not overwrite a concurrent successful rotation.
  - Without a store nothing changes. Existing cookies keep working and move to the store on their next write, so nobody is signed out.
  - `auth.getTokenFromRequest()` (middleware) returns no `accessToken` once a store is in use; read tokens server-side.
  - `@igrp/framework-next`: the access-token fallback that reads the session cookie directly now decodes through the store.

- Updated dependencies [dc06bd0]
- Updated dependencies [a34131c]
- Updated dependencies [3ad47e0]
- Updated dependencies [dc06bd0]
  - @igrp/framework-next-auth@0.2.0-beta.6
  - @igrp/framework-next-ui@0.2.0-beta.7
  - @igrp/framework-next-types@0.2.0-beta.6

## 0.2.0-beta.6

### Patch Changes

- Updated dependencies [323ed9e]
- Updated dependencies [323ed9e]
  - @igrp/framework-next-auth@0.2.0-beta.5
  - @igrp/framework-next-ui@0.2.0-beta.6
  - @igrp/framework-next-types@0.2.0-beta.5

## 0.2.0-beta.5

### Patch Changes

- eb909b4: Fix RP-initiated logout failing on hosts that serve several apps (and the IdP) under one domain. Auth cookies were scoped by name but all set at `Path=/`, so every request to the host — including the IdP's end-session GET, which also carries the id_token in its URL — sent every app's 2–4 KB, chunked session cookie. That tipped the request over the proxy's header limit (`431`, or `ERR_HTTP2_PROTOCOL_ERROR` over HTTP/2), the IdP session survived, and the user stayed signed in until the cookies were cleared by hand.

  - `buildAuthCookies` now confines the session, callback-url, PKCE, state and nonce cookies to the app's basePath (`basePathCookiePath`), so each app's cookies reach only its own routes. The CSRF cookie stays at `Path=/` under its previous name (`__Host-` requires it).
  - Those cookies are renamed once, from `.<slug>~` to `.<slug>_p~` (`authCookieSuffix`), so the old `Path=/` copy and the new one can never be read as the same cookie. Root-path apps are unchanged: same path, same names.
  - New `staleAuthCookies(basePath, presentNames)` returns this app's previous-generation cookie names (never another app's) with the options that expire them; the template middleware applies it on every response.
  - `igrpDeleteAuthCookies()` now expires each cookie at the path it was set at — the basePath for current path-scoped cookies, `/` for older ones — and sets `Secure` for `__Secure-` names, without which the browser ignores the deletion.

  ⚠️ Deploy note: users of basePath apps are signed out once (with auto sign-in on `/login` the SSO round-trip makes this invisible). Existing apps need the template middleware change (`expireStaleAuthCookies`) to sweep the old cookies; until then they expire on their own (30 days by default). Raising the proxy's header buffer is still advisable as headroom.

- Updated dependencies [eb909b4]
  - @igrp/framework-next-auth@0.2.0-beta.4
  - @igrp/framework-next-types@0.2.0-beta.4
  - @igrp/framework-next-ui@0.2.0-beta.5

## 0.2.0-beta.4

### Patch Changes

- f30c0df: `IGRPRootLayout` accepts an optional `lang` prop that sets the server-rendered `<html lang>`, so apps can render the document in the user's resolved locale. Defaults to `"pt"`, keeping the previous output for apps that don't pass it.
- 8221c21: Fix co-hosted apps losing their sessions when one app on the same host has no `NEXT_PUBLIC_BASE_PATH`. That root-path app used the stock `next-auth.session-token` name, which is a prefix of every basePath app's cookie. NextAuth reads session cookies by prefix, so the root app glued the other apps' cookies onto its own and failed with `Invalid Compact JWE` (`JWT_SESSION_ERROR`). Its session route then expired all of them, so switching between any two apps sent users back to `/login`. A root-path app now writes `next-auth.session-token~`, which no other app's name starts with.

  ⚠️ Deploy note: users of root-path apps are signed out once, and their old stock-named cookie lingers until it expires (`igrpDeleteAuthCookies()` sweeps it). Every app sharing a host must be upgraded, because one app still on the stock name keeps breaking the others.

- Updated dependencies [8221c21]
  - @igrp/framework-next-auth@0.2.0-beta.3
  - @igrp/framework-next-types@0.2.0-beta.3
  - @igrp/framework-next-ui@0.2.0-beta.4

## 0.2.0-beta.3

### Patch Changes

- Updated dependencies [6e5a30d]
  - @igrp/framework-next-auth@0.2.0-beta.2
  - @igrp/framework-next-types@0.2.0-beta.2
  - @igrp/framework-next-ui@0.2.0-beta.3

## 0.2.0-beta.2

### Patch Changes

- @igrp/framework-next-ui@0.2.0-beta.2

## 0.2.0-beta.1

### Patch Changes

- 1eadf0f: Add a scoped access-client config API, honour the configured timeout in Server
  Actions, and pin the `async_hooks` import to the builtin.

  - **`igrpWithAccessClientConfig(config, fn)`** (new). `igrpSetAccessClientConfig`
    updates the store in place via `Object.assign` when one already exists, and
    that object belongs to the async context that created it — normally the
    layout, for the whole request. A nested "use a different token for this one
    call" therefore did not nest: it overwrote the caller's token and every later
    call in the request kept using it. `igrpResetAccessClientConfig` had the same
    shape, blanking the enclosing context's token. The new helper runs the
    callback in its own `AsyncLocalStorage#run` scope over a **copy** of the
    current config, so the write cannot escape. Existing callers are unaffected.

  - **`IGRP_ACCESS_MANAGEMENT_TIMEOUT`** (new, optional). `apiManagementConfig.timeout`
    only reaches the store down the layout path, which threads it explicitly into
    the data providers. A Server Action or Route Handler runs in a fresh async
    context and never sees the config object, so `igrpEnsureAccessClientConfig`
    rebuilds the store from the environment — it already did this for `baseUrl`
    via `IGRP_ACCESS_MANAGEMENT_API`, but had no timeout equivalent, leaving every
    action on the 10s default. This is the same "dead config" defect already fixed
    once on the read path. A malformed or non-positive value falls back to 10s
    rather than producing an `AbortSignal` that fires immediately or never.

  - **`node:async_hooks`** instead of bare `async_hooks`. A bare specifier is a
    valid npm package name, so it can be shadowed by anything that installs one,
    and Next's Edge runtime only exposes the builtin under the prefixed form.

- a0e6d3d: Deep review of `@igrp/framework-next`: fix the login-redirect swallow, the
  basePath permission denial, the Server Action credential gap, and a batch of
  correctness and hygiene issues.

  **`@igrp/framework-next-ui`**

  - `IGRPLayoutErrorBoundary` no longer swallows Next.js control-flow signals.
    The framework's header/sidebar data providers call `redirect('/login')` on a
    401/403 from Access Management, and `redirect` signals by throwing. Because
    the providers render behind a `<Suspense>` nested in this boundary, the throw
    reached the client, where the boundary latched before Next's own
    `RedirectBoundary` — so a user with an expired session saw a permanently
    broken header and sidebar instead of the login page. Both
    `getDerivedStateFromError` and `componentDidCatch` now call `unstable_rethrow`.

  **`@igrp/framework-next`**

  - **basePath permission checks no longer deny everyone.** `igrpGetClaims()`
    recovered the access token with `getToken` but no `cookieName`, so it looked
    for the stock NextAuth cookie while `withIGRPAuth` had written a
    basePath-scoped one. Every permission check from a Server Action or Route
    Handler denied a user who held the permission, in any app setting
    `NEXT_PUBLIC_BASE_PATH`. Naming is now delegated to `sessionCookieName`.
  - **Server Actions work, and fail closed.** The four fetch actions in
    `@igrp/framework-next/actions` resolved credentials from an
    `AsyncLocalStorage` store that no Server Action ever has, so they built a
    client with no base URL and an empty bearer. They now recover the session
    (new `igrpEnsureAccessClientConfig`) and refuse before contacting Access
    Management when none can be recovered — these are POST endpoints taking a
    caller-supplied `appCode`, so the two had to be fixed together.
  - `layoutData` replaces `layoutMockData`, which was production configuration
    wearing a preview-mode name. `layoutMockData` is still read for one release;
    setting both is rejected. New `igrpResolveLayoutDataSource` export.
  - `igrpBuildConfig` now validates `layout` and (when sync is on)
    `appInformation.name`. Both are required by `IGRPConfigArgs` and neither was
    checked; a missing `appInformation` surfaced inside `after()`, where nothing
    but a server log ever sees it.
  - The data hooks use `igrpGetAccessClient()` instead of four hand-rolled
    `AccessManagementClient.create` calls, so an unconfigured client now reports
    that clearly.
  - `apiManagementConfig.timeout` is honoured on read paths. It was dead config:
    nothing ever wrote it into the per-request store, which only defaults
    `timeout` when it _creates_ the store, so every read-path client sat on the
    10s default. `IGRPLayoutFull` now threads it through to both providers.
  - `igrpGetClaims` decides the session-cookie name by probing the cookie jar
    rather than from `NEXT_PUBLIC_BASE_PATH` alone. `withIGRPAuth` only suffixes
    cookie names when `cookieIsolation` is `'basePath'` (its default), and this
    package cannot see that option — gating on the env var alone would have fixed
    the default configuration and broken `cookieIsolation: 'none'`.
  - `igrpSyncRoutes`: resource names replace every path separator
    (`/admin/users` produced `svc--admin/users`), and the param-map parser is
    brace-counted instead of a non-greedy regex that truncated on nested objects.
  - `igrpStartupSync` waits 60s before retrying a failed sync. It is scheduled
    via `after()` on every request, so a down Access Management server got a full
    sync attempt per request.
  - `useLayoutData` no longer awaits two documented no-op Server Actions before
    `router.refresh()`.
  - `IGRPRootLayout` accepts `lang` (defaults to `'pt'`); `IGRPLayoutFull` accepts
    `defaultSidebarOpen` (defaults to `true`).
  - `IGRPGlobalLoading` no longer throws or redirects out of a loading placeholder.
  - `igrpBuildQueryString` encodes parameter names as well as values.
  - `igrpEnsureAccessClientConfig` is exported from the package root.
  - Server-only modules carry a real `import 'server-only'` guard —
    `server-only` is now a declared dependency, so the existing guards resolve.
  - Adds a `typecheck` script (the last framework package without one) and runs
    `typecheck` + `test` in `release`. Removes the unused ESLint devDependencies
    and the dead `safe-await` / `toUpperCaseIdentifier` / `mapperMenu` /
    `mapperUser` exports.
  - The header and sidebar providers wrap a layout-data transport failure as
    `IgrpLayoutDataError` with code `IGRP_LAYOUT_DATA_FAILED` and the original
    error as `cause`, so a boundary's `onError` reporter gets a stable code
    instead of a bare `ApiClientError`. The code existed in `IgrpErrorCode` and
    was never thrown. `unstable_rethrow` runs first so a 401's `redirect('/login')`
    still reaches the router. `IGRP_APP_HOME_SLUG_INVALID`,
    `IGRP_AUTH_CONFIG_INVALID` and `IgrpAuthConfigError` are marked
    `@deprecated` rather than deleted — narrowing a public union is a breaking
    change even when nothing throws the members.
  - `parseRouteParamMap` skips string literals while brace-counting. An opening
    brace inside a string inflated the depth, so the scan never rebalanced and
    dropped that route **and every route after it** from the resource sync.
  - `vitest.config.ts` includes `.tsx`, which it did not — the layout providers
    could not be tested at all. They now have coverage (13 cases), as does
    `IGRPLayoutFull`'s wiring (5).
  - `showPreviewMode` is no longer written by `SidebarDataProvider` — no consumer
    reads it and the field is `@deprecated`.

  **`@igrp/framework-next-types`**

  - Adds `IGRPLayoutDataSource` and `IGRPConfigArgs.layoutData`; deprecates
    `IGRPMockDataAsync` (now an alias) and `layoutMockData`.

  **`@igrp/framework-next-auth`**

  - `resolveSecureCookiesFlag` moves to the shared `/cookies` entry point so
    `@igrp/framework-next` can reuse it instead of copying cookie logic.

  **`@igrp/template-migrator`**

  - Migration `39-layout-data-source-rename` switches `templates/demo-v1` to
    `layoutData`.

- 8a6ecbe: Refuse expired claims, and stop duplicating auth helpers.

  - `igrpGetClaims` now returns `status: 'error'` when the access token is past `exp` (with a 30s skew allowance), so `igrpAuthorize` / `igrpAssertAuthorize` fail closed. In a Server Action the token is recovered straight from the session cookie via `getToken`, which decrypts but does **not** run the `jwt` callback — so no refresh and no expiry check ran, and a revoked role kept working until the _cookie_ expired rather than the token. Requires `@igrp/framework-next-auth` with `claimsExpired`.
  - `resolveSecureCookie` and `isNextControlFlowError` are imported from `@igrp/framework-next-auth` (`./cookies`, `./runtime`) instead of being redefined here. They were copied to avoid rebuilding the chain root for a few lines; two hand-synced copies of security-relevant cookie logic is the worse trade.
  - `igrpDeleteAuthCookies` takes a single optional `cookieBasename` (default: NextAuth's basename, which also matches `__Secure-` prefixed, chunked and basePath-scoped forms). The previous `(prodCookieName, devCookieName)` pair only looked like independent control — the prod name _contains_ the dev name, so the first test already matched both.

- 23343a3: Stop pointing developers at `IGRP_SESSION_REFETCH_INTERVAL`, which nothing
  reads.

  `@igrp/framework-next` — the claims-expired error returned by
  `src/lib/permissions.ts` told the reader their poll interval was "too high" and
  named the env var as the thing to lower. Following that advice does nothing.
  The message now names what actually recovers the session (`IGRPSessionWatcher`
  scheduling a refresh from `session.expiresAt`) and what to check when it does
  not: that the watcher is mounted, and that the IdP is still issuing refresh
  tokens.

  `@igrp/framework-next-ui` — the comment in `IGRPSessionWatcher` describing the
  fallback poll cited the env var and a "default 150s" that has not been true
  since the adaptive scheduler landed. It now points at `sessionArgs.refetchInterval`
  and states there is no env var for it.

  Comment and message text only; no behavioural change.

- 4b5338f: Second review pass: fix packaging, input plumbing and three broken component behaviours.

  **Packaging — the published `dist` was not loadable by Node (all three packages)**

  Each package declares `"type": "module"`, so Node applies ESM resolution to `dist`,
  which requires fully specified paths. Babel copied relative specifiers through
  untouched, so `./components/horizon/button` stayed extensionless and a native
  `import()` failed with `ERR_MODULE_NOT_FOUND` — 165 such specifiers in the design
  system's `index.js`, and 167 in the published `0.1.0-beta.147` tarball. Bundlers
  probe extensions themselves, which is why it went unnoticed. A new Babel plugin
  (`scripts/babel-plugin-add-import-extension.cjs`) resolves each specifier against
  the source tree and appends `.js` (or `/index.js` for a directory), and
  `build-pipeline.test.ts` now fails if any slip through.

  **`IGRPInputSearch` — the debounce never debounced**

  `isDebouncedCallback` was called during render, so every render produced a new
  closure with a new `timeout` binding and `clearTimeout` never had anything to
  cancel. Typing five characters fired `onSearch` five times, each delayed by
  `debounceMs` (default 2000), so a handler wired to a request issued one request
  per keystroke, all landing later and out of order. It is now a `useDebouncedCallback`
  hook holding the timer in a ref, with cleanup on unmount.

  **`IGRPSelect` — three defects**

  - The `value` prop only seeded a reducer, so it was write-once: changing it after
    mount did nothing despite being documented as controlled.
  - In form mode the trigger label came from `formContext.getValues()` inside a
    `useMemo` that did not depend on the form value. `getValues` is not reactive, so
    `form.setValue()` moved the field on while the trigger kept the previous label.
    (`form.reset()` happened to work.) It now derives from `field.value`.
  - `showSearch` rendered a text input inside Radix's `SelectContent`, whose typeahead
    intercepts printable keys and pulls focus back to the matching item — only the
    first character ever landed. Typing "min" left "m" in the box. The input now stops
    propagation for typing keys while letting Escape/Tab/Enter/arrows reach Radix.
  - Group headings were derived from the unfiltered options, so a group whose options
    were all filtered out still rendered an empty heading.
  - Dropped a hand-rolled `aria-expanded` on the trigger that duplicated (and could
    contradict) the one Radix manages.

  **Inputs — IGRP-only props leaked to the DOM, and `inputClassName` did nothing**

  `IGRPInputProps` unions `IGRPBaseAttributes` with `React.ComponentProps<"input">`, so
  components forwarding rest props rendered `iconname`, `iconsize`, `inputclassname`
  and friends as invalid DOM attributes. Affected `IGRPTextarea`, `IGRPInputTime`,
  `IGRPInputHidden`, `IGRPInputPassword`, `IGRPInputUrl` and `IGRPInputPhone`.
  A new `igrpOmitNonDomProps` helper strips them. Along the way `inputClassName` —
  advertised by every input's public type but implemented only in `IGRPInputText` and
  `IGRPInputColor` — now works in textarea, time, password, url and phone, and
  `className` no longer doubles as the label's class in textarea, time and phone.
  `IGRPTextarea` gains `labelClassName` / `inputClassName`, which its `Pick` omitted.

  **`IGRPPdfViewer`**

  - **Default viewer changed from `"google"` to `"native"`.** The previous default sent
    every document URL to `https://docs.google.com/viewer?url=…`, so Google received —
    and had to be able to fetch — the URL. That is the wrong default for a government
    framework, and it was also the least robust: `"google"` has no fallback, while the
    nested components already defaulted to `"auto"`. Pass `viewerPreference="google"`
    explicitly to restore the old behaviour.
  - Removed a hardcoded 1-second `setTimeout` that hid the document list behind a
    spinner on mount regardless of whether anything was loading.
  - The `document` prop shadowed the global in four components; it is now aliased on
    destructuring. The public prop name is unchanged.

  **Removed `src/components/theme-provider.tsx`**

  Dead code: exported from nothing, imported by nothing. It was a second theme system
  that wrote `html.light/dark` and `localStorage["theme"]` directly — the keys
  `next-themes` owns — read `localStorage` in a `useState` initialiser (a `ReferenceError`
  on any server render), bound a global unmodified `d` keypress to toggle the theme with
  no opt-out, and removed its transition-suppressing `<style>` inside nested
  `requestAnimationFrame`, so switching theme in a background tab left every CSS
  transition on the page disabled. Theming goes through `next-themes` via
  `IGRPThemeProvider`, which is unaffected.

  **Lint**

  `igrp/token-policy` now also runs on `src/lib/**`. It was scoped to components only,
  so a raw palette colour added to `IGRPColors` — the map every badge, alert, card and
  stats-card pulls classes from — passed `pnpm lint` and shipped to every consumer of
  that slot.

  **`IGRPInputHidden` emitted visible layout**

  In form mode it rendered through `IGRPFormField`, which is a _layout_ wrapper: an
  outer div, a `FormItem` (`flex flex-col gap-2`) and an inner flex row around the
  control. The input is `display:none`, but those three divs are not — inside a form
  laid out with `gap-*`, every hidden field consumed a gap and left a visible blank
  band. It now uses `Controller` directly and emits the input alone, with no wrapper
  markup. It also renders a bare `<input>` instead of the `Input` primitive (whose
  forty-odd sizing and border utilities are inert on a hidden element; `data-slot="input"`
  is preserved), and no longer forwards `required`, which is not a valid attribute on
  `type="hidden"`.

  Note: a validation error on a hidden field no longer renders a `FormMessage`. It had
  nowhere sensible to appear and the user cannot act on it; surface such errors through
  the form's global error instead.

  **Prop leaks: completing the round-two fix (14 more components)**

  The earlier pass fixed the components that had been found leaking and added a
  regression test covering exactly those — which made a partial fix look complete.
  Sweeping the whole surface found fourteen more forwarding IGRP-only props to the
  DOM: `IGRPDateTimeInput`, `IGRPInputSearch`, `IGRPInputFile`, `IGRPInputNumber`,
  `IGRPCheckbox`, `IGRPSwitch`, `IGRPRadioGroup`, `IGRPInputAddOn`, `IGRPButton`,
  `IGRPBadge`, `IGRPAvatar`, `IGRPStatsCard`, `IGRPHeadline` and `IGRPLink` — landing
  attributes such as `iconname` and `inputclassname` on `button`, `div`, `span` and
  `a` elements.

  The regression test is now exhaustive by construction: alongside the per-component
  assertions it walks `src/components`, collects every file whose props type mentions
  `IGRPBaseAttributes` or `IGRPInputProps`, and fails if any of them is missing from
  the sweep. A new component that forgets the guard cannot pass CI.

  Also fixed while there: `className` was reaching the label instead of the wrapper in
  `IGRPDateTimeInput` and `IGRPInputFile` (both now take `labelClassName`), and in
  `IGRPDateTimeInput` `className` was not applied to the field at all, so the
  documented prop did nothing.

  **Date inputs only accept a value written in `dateFormat`**

  `parseDateInput` (public API, and what `IGRPDatePickerInputSingle` parses typed text with)
  was strict about separators and year width but lenient about day and month width: with
  `dateFormat="dd-MM-yyyy"` it accepted `1-8-2026` and `26-8-2026`, which are not what that
  format renders. The rule is now a round trip — parse the text, re-render it with the same
  `dateFormat`, and require a match — so a value is accepted only when it is written the way
  the format writes it. This also replaces a string-length heuristic that stood in for
  validation on formats with named months, so `dd MMM yyyy` now takes `26 Aug 2026` and
  rejects `26 aug 2026` and `26 August 2026`.

  A format whose tokens are single letters (`d-M-yyyy`) additionally accepts the zero-padded
  spelling, because `maskDateInput` has to commit to a width while the user is still typing and
  pads to two; without that the mask would fight the parser and such a field would accept
  nothing at all. For `dd-MM-yyyy` the padded form _is_ the format, so nothing is loosened.

  `maskDateInput` no longer zero-pads a four-digit year when a separator closes it early.
  Padding `26` to `0026` turned a half-typed year into a well-formed date in the year 26 — with
  `yyyy-MM-dd`, entering `26-08-2026` was silently accepted as `0026-08-20`.

  Typing is unchanged: the mask still rewrites keystrokes into `dateFormat`, so `1-8-2026` in a
  `dd-MM-yyyy` field still becomes `01-08-2026` and commits. What now gets rejected is text the
  mask cannot bring into shape — a pasted `2026-08-26` in a day-first field, a short year, a
  named month in the wrong case.

  **Dependency updates**

  `cn` 0.2.6 → 0.3.0 and `react-dropzone` 20.1.1 → 20.1.2 (runtime), plus `vitest`,
  `zod`, `react-hook-form` and `eslint-plugin-react-refresh` on the dev side, aligned
  across the workspace.

  `cn` is the class merger behind all 85 of its call sites, so it was diffed against
  0.2.6 rather than assumed: 1 624 cases built from the design system's own 712 class
  strings (single, base-plus-override and conditional forms) plus 31 Tailwind conflict
  pairs produced zero differences, and the export surface is unchanged. Its one real
  break is dropping `./package.json` from the exports map, which nothing here imports.

  **`@babel/*` is deliberately NOT updated to 8.x.** Re-tested against the current
  releases — `@babel/core` 8.0.5 with `babel-plugin-react-compiler` 1.0.0 — and it still
  fails exactly as before: the compiler cannot lower a destructured parameter with a
  default value, and `@babel/preset-react` 8 emits `react/jsx-dev-runtime` under the env
  the build scripts run in. See the header of `scripts/react-compiler-babel-config.cjs`.

- 147f51a: Fix the published type declarations being unusable under `node16`/`nodenext`,
  close the contract gate's blind spot to Access Management DTO drift, and mirror
  the four `IGRPUserDTO` fields that drift had hidden.

  ### ⚠️ The current user's full Access Management DTO was being sent to the browser

  `fetchCurrentUser` returned `result.data` — the raw `IGRPUserDTO` — and both the
  header and sidebar data providers hand it straight to a `'use client'`
  component. Props to a client component are serialized into the RSC payload, so
  every authenticated page render shipped the whole DTO to the browser, including
  `nic` (national identity number), `phoneNumber` and `metadata`, the free-form
  `Record<string, unknown>` the authorization server owns and enriches into issued
  JWTs.

  It type-checked because `IGRPUserDTO` is assignable to the declared
  `IGRPUserArgs`, and a variable (unlike a fresh object literal) gets no
  excess-property check. `mapperUser` existed precisely to narrow this and had
  **no callers**.

  `fetchCurrentUser` now narrows at the fetch boundary via `mapUserDTO`, which
  lists every forwarded field explicitly and withholds `metadata`, `nic`,
  `phoneNumber` and `emailVerified` — none of which any framework component
  renders. Consumers reading `IGRPHeaderDataArgs.user` /
  `IGRPSidebarDataArgs.user` now receive exactly the declared `IGRPUserArgs`;
  code relying on an undeclared DTO field being present at runtime will stop
  seeing it. An app that needs one should read the DTO server-side and pass down
  that field rather than widening the shape every browser receives. Ten tests pin
  the boundary, since the type system structurally cannot.

  ### ⚠️ The published types were silently `any` for `nodenext` consumers

  `@igrp/framework-next-types` is `"type": "module"`, but `tsc` copied its
  extensionless relative specifiers straight into `dist/*.d.ts`
  (`from './types/header'`). Under `moduleResolution: "node16" | "nodenext"` that
  is TS2834 — and because the error is raised _inside a `.d.ts`_, the
  near-universal `skipLibCheck: true` swallows it. Every type in the package then
  resolved to `any`, with no diagnostic anywhere: a consumer could write
  `const x: IGRPMenuItemArgs = { totallyWrong: 123 }` and compile clean.

  Relative imports now carry an explicit `.js` extension, which `moduleResolution:
"bundler"` (what every in-repo consumer uses, and why nothing caught this)
  accepts unchanged. No API change — but a `nodenext` consumer that was compiling
  green may now see real type errors for the first time.

  ### The AM contract gate could not see a missing field

  `contract/am-contract.ts` asserted DTO → framework _assignability_, which proves
  the framework type is never wider than the wire. It is structurally blind to the
  opposite drift: a DTO that **grows** a field is still assignable to the older,
  smaller framework type. `IGRPUserDTO` had gained `nic`, `phoneNumber`,
  `emailVerified` and `metadata` with the gate green throughout, and
  `mapperUser` was silently dropping all four.

  The gate now also asserts **field coverage** via `MirrorsAllKeys`, for all twelve
  mirrored DTOs. A DTO field the framework does not carry fails the build and names
  itself (`missing: "nic"`). Deliberate omissions must be named in the assertion,
  so an intentional gap is distinguishable from an oversight.

  ### Type changes
  - **`IGRPUserArgs` is now documented as a deliberate subset of `IGRPUserDTO`,
    not a mirror of it** — it is the one framework shape serialized to the browser.
    The four DTO fields it does not carry (`metadata`, `nic`, `phoneNumber`,
    `emailVerified`) are named individually in the contract gate's exclusion list,
    so the key-coverage check still fails on any _other_ new DTO field: widening
    the browser payload has to be a decision someone writes down.
  - **`IGRPConfigClient` had a signature no template could use** — it read
    `() => Promise<IGRPConfigArgs>` and its docs pointed at a _default_ export,
    while the real factory is a named `createConfig` taking the per-request layout
    config. Now `(config: IGRPLayoutConfigArgs) => Promise<IGRPConfigArgs>`, and
    `templates/demo-v1` applies it (see migration 38 below).
  - **`IGRPRoleArgs.permissions`** stays optional but documents the wire truth: AM
    always sends it.
  - **Four fields deprecated — nothing reads them**, so setting them has never had
    an effect: `IGRPConfigArgs.showLanguageSelector`, `.loginUrl`, `.logoutUrl` and
    `.showSettings` (the settings link is gated by
    `IGRPHeaderDataArgs.showSettings`, a different object with the same field
    name), plus `IGRPSidebarDataArgs.showPreviewMode`, which `@igrp/framework-next`
    writes and no UI consumes. Kept for one release.

  ### Tooling and docs
  - **New `check:dist` gate, run after `tsc -b`.** The `.js`-extension fix above
    had nothing enforcing it: dropping one extension left `check:barrel`,
    `check:contract` and `tsc -b` all green while broken declarations shipped.
    `check:dist` asserts every relative specifier in `dist/**/*.d.ts` carries the
    extension, and names the file and specifier when one does not.
  - `MirrorsAllKeys`' `Ignored` parameter is constrained to `keyof From`, so a
    deliberate omission cannot outlive the field it exempts — if the AM client
    drops the property, the ignore stops compiling instead of persisting as a
    claim nobody re-checked.
  - `@igrp/framework-next-ui` pins `IGRPToasterPosition` against the position type
    `IGRPToaster` actually accepts, in both directions. Passing the value only
    proved one way: a member sonner _gained_ would have left the framework union
    quietly incomplete. Type-only, so Babel emits nothing.
  - `check:barrel` now recurses into subdirectories, recognises `export declare` /
    `export enum`, resolves `X as Y` to the exported name, and **gates the README
    export table** — matched against the table rows rather than the whole file (a
    name mentioned in prose used to count as documented), and checked both ways so
    a row naming a removed type fails too — the only export list a consumer reads, and the one that had
    quietly lost `IGRPMenuTypeSyncable` and `IGRPApplicationTypeSyncable`.
  - Dropped the `next` peer and dev dependency: nothing in the package references a
    Next.js type. `next-auth` (peer) and `react` (optional peer) stay — they are
    reached transitively through `SessionProviderProps`.
  - README no longer presents the framework **build order** as this package's
    dependency chain; `design-system` sits in that order but does not depend on it.

  ### Template migration 38

  `@igrp/template-migrator` ships `38-config-client-annotation`, which annotates
  the template's `createConfig` with the corrected `IGRPConfigClient` and drops the
  `as IGRPLayoutConfigArgs` cast from both layouts — the cast was never
  load-bearing (`getLayoutConfig()` was already assignable), and an `as` on a
  cross-package type is what hides the next drift.

  **It requires the `@igrp/framework-next-types` from this wave**: against an older
  pin, `igrp.template.config.ts` fails with "Expected 0 arguments, but got 1".
  Apply it together with the dependency-resync migration.

  ### Documentation and build hardening
  - **`verbatimModuleSyntax: true`** — the direct compiler guard on this
    package's central invariant. Imports and exports are now erased exactly as
    written, so a value import cannot slip into a package that ships no JavaScript
    entry point; it would have to be written as one and fails with TS1484.
  - **`isolatedDeclarations: true`** on the build config, with `allowJs` dropped
    (there is no JS under `src/`, and the two are mutually exclusive). For a
    declaration-only package this is the strongest available guarantee that every
    export stays emittable from its own declaration, and it passes today with no
    source changes — it only gets expensive to adopt later.
  - **`IGRPMockDataAsync` and `IGRPConfigArgs.layoutMockData` now document what
    they actually are.** Despite the name, the framework calls both functions on
    every render in _both_ modes and keeps most of what they return in production;
    only `user` / `showIGRPSidebarTrigger` (header) and `user` / `menuItems` /
    `apps` / `appCode` / `showPreviewMode` (sidebar) are overridden. Returning a
    stub "because it is only mock data" silently drops the entire header and
    sidebar configuration, with no error and no type complaint. The JSDoc carries
    the full override table; the rename itself is tracked in `KNOWN-ISSUES.md`.
  - **`IGRPSidebarDataArgs.menuItems`** documents that it is discarded whenever
    auth is real — every production app authors an array that is thrown away.
    Making it optional needs a default in `@igrp/framework-next-ui`; that default
    landed in the same wave, so the field **is** optional now — see the
    `next-ui-review-fixes` changeset.
  - Four cross-package handover notes added to the repo-root `KNOWN-ISSUES.md`
    (the `layoutMockData` rename, `menuItems` optionality, the dead
    `showPreviewMode` wire, and the 9-pin migration dependency drift), each with
    the diagnosis and the ordered steps to land it in the owning package.
  - **A `typecheck` script and `noUnusedLocals` / `noUnusedParameters`**, closing
    this package's share of repo `KNOWN-ISSUES` #1. The root `pnpm typecheck` is
    `pnpm -r run typecheck`, which silently skips packages that do not define the
    script — it covered only `next-auth` before, and now covers `next-types` too.
    Not added to `release`: unlike `next-auth`, this package's `build` already
    type-checks.

- 147f51a: Fix a silent React Compiler bailout, three stale-state bugs in the app shell, a
  gate that failed open, and an SSR/client split on every external menu link.

  ### ⚠️ `IGRPAuthForm` had lost React Compiler memoization, silently

  `babel-plugin-react-compiler` (through 1.0.0) cannot lower a `TryStatement` with
  a finalizer — `Todo: (BuildHIR::lowerStatement) Handle TryStatement with a
finalizer ('finally') clause`. It swallows that per function and emits the
  module **uncompiled**, so the build stays green while memoization disappears.
  `onSubmit`'s `try/catch/finally` put the whole login form in that state, and
  nothing in source review, `tsc` or the test suite could see it.

  The `finally` was wrong on its own terms too: on the happy path `signIn()` never
  resolves — it navigates away — so clearing the loading flag there un-spun the
  button mid-redirect. It is now cleared only on the failure path.

  `src/__tests__/build-pipeline.test.ts` asserts on the emitted `dist/` that every
  eligible client module carries compiler output — `.ts` as well as `.tsx`, since
  a hook is exactly as memoizable as a component and a bailout in one is exactly
  as silent. A second assertion pins that the first is not passing vacuously by
  naming the three client hooks it must be covering. It skips when `dist/` is
  absent, and `release` now runs `build && typecheck && test` before publishing.

  ### ⚠️ The published types were silently `any` for `nodenext` consumers

  `@igrp/framework-next-ui` and `@igrp/framework-next` are both `"type": "module"`,
  and `tsc --emitDeclarationOnly` copies module specifiers into `dist/*.d.ts`
  verbatim. Every relative specifier they emitted was extensionless — 62 and 17
  respectively — which is TS2835 under `moduleResolution: "node16" | "nodenext"`.
  Because the error is raised _inside a `.d.ts`_, the near-universal
  `skipLibCheck: true` swallows it and every exported type resolves to `any`.

  Reproduced against the published layout: a consumer could write

  ```ts
  export const bad: IGRPMenuLabels = { totallyMadeUpField: 12345 };
  export const alsoBad: IGRPForbiddenProps = { homeHref: { not: 'a string' } };
  ```

  and `tsc` exited **0**. The same file now reports TS2353 and TS2322.

  This is the identical defect already diagnosed and fixed in
  `@igrp/framework-next-types`; the fix was never carried to the two sibling
  packages with the same build shape. Note it affected only the **declarations** —
  `scripts/babel-plugin-add-import-extension.cjs` has always fixed the `.js` half,
  so the packages loaded correctly at runtime and only their types were broken,
  which is exactly how it survived three source-level reviews. Nothing in-repo
  could catch it either: `templates/demo-v1` uses `moduleResolution: "bundler"`,
  which accepts both spellings.

  Relative imports in `src/` now carry an explicit `.js` extension (174 specifiers
  across both packages, including dynamic `import()`), and both packages gained
  the `check:dist` gate `next-types` already had, wired into `build` and into the
  `build:without_reactcompiler` escape hatch. The Babel plugin is idempotent for
  specifiers that already carry an extension, so one spelling in `src/` satisfies
  both emitters. **No API change** — but an external `nodenext` consumer that was
  compiling green may now see real type errors for the first time.

  ### ⚠️ Every external menu link rendered differently on the server and the client

  `resolveAnchorTag` was built on the design system's `igrpIsExternalUrl`, which
  compares against `window.location.origin` **inside a `try`**. Under SSR the
  `ReferenceError` is swallowed and it answers `false` for every URL. So the
  server rendered external menu items as `next/link` and the client re-rendered
  them as `<a target="_blank" rel="noopener noreferrer">` — a hydration mismatch
  on the element type itself, plus a window in which the link carried no
  `rel="noopener"`.

  Externality is now decided from the URL's own shape (scheme or
  protocol-relative), which gives the same answer on both sides of hydration.
  `@igrp/igrp-framework-react-design-system` is unchanged; its helper is still
  correct in the browser, just not usable in code that server-renders.

  ### ⚠️ `IGRPAuthorization` and `IGRPGuardPage` failed open on an empty list

  `[].every(...)` is `true`, so `permission={[]}` rendered gated children to
  **everyone** under the default `mode="all"`, while the same input under
  `mode="any"` denied. An empty list now denies in both modes, through a shared
  `igrpIsAllowedBy` that both components — and consumers — can call. These remain
  client-side rendering control; the authoritative gate is still the server-side
  `igrpAssertAuthorize`.

  ### Stale state in the persistent chrome
  - **Folders no longer open on navigation.** The sidebar mounts once per session,
    so `<Collapsible defaultOpen>` was read on that one mount and never again:
    navigating from a leaf in folder A to a leaf in folder B left B collapsed
    while its trigger showed the active highlight. The open state is now
    controlled and opens on the `hasActiveChild` edge, so it reveals the route the
    user landed on without fighting a manual collapse elsewhere.
  - **Breadcrumbs re-measure their overflow.** `useBreadcrumbOverflow` observed an
    element whose box never changes when its children do, with deps of
    `[containerRef]` — so it measured once at mount and every later answer was
    stale: a long trail measured at mount kept its ellipsis on a two-segment
    route, and vice versa. It now takes a required `contentKey`, derived from the
    items (never from the collapsed output, which would oscillate).
  - **The session watcher reacts to navigation.** It read
    `window.location.pathname` inside an effect that depended only on
    `[status, session, router]`, so an unauthenticated user who client-navigated
    into a protected route was never redirected — `status` had not changed.
  - **Menu search survives a re-render.** The query reset keyed off the `menus`
    array identity, clearing what the user was typing on every render in which the
    caller rebuilt the array — which is every render for anyone passing an inline
    literal.

  ### Menu tree: nested folders are no longer dropped

  A `FOLDER` inside a `FOLDER` was typed as a leaf, so its entire subtree vanished
  from both the sidebar and menu search — routes the backend advertised became
  unreachable, with no error. The sidebar still renders two levels (that is what
  `SidebarMenuSub` and the icon-mode dropdown express), but deeper descendants are
  now hoisted into the nearest folder rather than discarded, with a cycle guard on
  `parentCode`.

  ### Accessibility
  - **Carousel.** `opacity-0` + `pointer-events-none` blocks the mouse and nothing
    else, so off-screen slides stayed in the tab order and the accessibility tree —
    with four slides, a keyboard user tabbed through sixteen invisible dots and a
    screen reader announced all four headings. Inactive slides are now `inert` +
    `aria-hidden`, and the dot strip is rendered once for the carousel instead of
    once per slide.
  - **Icon-mode menu dropdown now closes on selection.** An `onSelect` that called
    `preventDefault()` suppressed Radix's close, leaving the menu open over the
    page just navigated to.
  - **Folders emit one list item.** The icon-mode and expanded surfaces were two
    `SidebarMenuItem`s and only the button of the hidden one was hidden, leaving an
    empty `<li>` per folder in expanded mode.
  - **The header's settings link had no accessible name.** It renders an icon and
    nothing else, so a screen reader announced only the href. It now carries an
    `aria-label` plus `sr-only` text, overridable via `settingsLabel`.
  - `<p>` inside `<h3>` in the login form (the parser closes the heading early, so
    the DOM React hydrates is not the one it built), and an unbounded unread badge
    that could overflow its 14px circle.
  - The theme selector keyed its options by display `name`, which the standard and
    scaled groups share by design — now keyed by `value`, the CSS class suffix,
    which is unique by construction.
  - **The command palette's accessible name was English.** The design system's
    `CommandDialog` renders its `title` into an `sr-only` `DialogTitle` and
    defaults it to "Command Palette"; nothing passed one, so the one string only
    screen-reader users hear was the one string not in pt-PT. Now
    `labels.dialogTitle` / `labels.dialogDescription`.
  - **`IGRPLayoutErrorBoundary` reports what it catches.** It had no
    `componentDidCatch` at all — it rendered its fallback and dropped the error
    with no log, no stack and nothing for an observability tool to hook. It now
    logs by default and takes an `onError(error, info)` for a real reporter.
  - **The active theme no longer flashes.** The `theme-*` class was applied to
    `<body>` in a passive `useEffect`, i.e. after the browser had already painted
    — so every load showed the default theme first. It now uses a layout effect
    (isomorphic, so SSR does not warn), and `igrpActiveThemeClassName()` is
    exported so a root layout can render the class server-side and remove the
    flash before hydration too. `IGRP_ACTIVE_THEME_COOKIE` is exported alongside it.
  - `IGRPTemplateLoading` dropped an `aria-label` that duplicated — and would
    silently override — its own visible status text.

  ### pt-PT defaults, exposed as overridable props

  The chrome mixed hardcoded English (`Profile`, `Notifications`, `Settings`,
  `Log out`, `Mark all as read`, `Home`, `Toggle menu`, `(opens in new tab)`,
  `Applications Center`) into otherwise pt-PT surfaces, with no way for a consumer
  to change it. Every such string is now pt-PT by default and overridable.

  `IGRPTemplateModeSwitcher` and `IGRPTemplateThemeSelector` were English
  end-to-end with no props at all — including the theme names themselves
  (`Default` / `Blue` / `Green` / `Amber`), which is why the selector also gained
  `themes` / `scaledThemes`. Pass `scaledThemes={[]}` to hide the scaled group.

  New catalogs and props — all additive: `IGRP_MENU_LABELS_PT_PT`,
  `IGRP_NAV_USER_LABELS_PT_PT`, `IGRP_NOTIFICATIONS_LABELS_PT_PT`,
  `IGRP_COMMAND_SEARCH_LABELS_PT_PT`, `IGRP_MODE_SWITCHER_LABELS_PT_PT`,
  `IGRP_THEME_SELECTOR_LABELS_PT_PT`, `IGRP_DEFAULT_THEMES`, `IGRP_SCALED_THEMES`,
  plus `menuLabels` / `navUserLabels` on `IGRPTemplateSidebar`, `labels` on every
  component that owns copy, `settingsLabel` on `IGRPTemplateHeader`, and
  `subtitle` / `homeHref` / `homeLabel` on `IGRPTemplateNotFound`.
  `IGRPTemplateMenus`' `navAriaLabel` prop is deprecated in favour of
  `labels.navAriaLabel` and still wins for one release.

  Substitution goes through the design system's `igrpFormatMessage`, not
  `String.prototype.replace(string, string)` — which interprets `$&`, `` $` ``,
  `$'` and `$n` **in the replacement**. Menu names come from the backend and the
  search query is typed by the user, so a `$` sequence corrupted the output and
  leaked the surrounding template: searching ``a$`b`` rendered
  `Sem resultados para "aSem resultados para "b".`

  The design system's `useIGRPi18n()` catalog is closed to this package —
  `IGRPI18nStrings` enumerates DS component groups and the provider merges a fixed
  list — so props are the seam. `useIGRPLocale()` **is** usable, and
  `IGRPTemplateNotifications` now takes its timestamp locale from there instead of
  defaulting to a hardcoded `pt-PT`.

  ### API corrections
  - **`IGRPTemplateHeader` can feed its own command palette.** `commands` is now a
    prop; without it the built-in palette opened empty on every shortcut, and the
    only way to give it contents was replacing it wholesale via `slots.search`.
  - **`IGRPTemplateSidebar` renders `IGRPSidebarError` instead of throwing** when
    `data` is missing. A render throw from a client component escapes to the
    nearest boundary and takes the whole segment down for a pane-level problem.
  - **`IGRPTemplateNavUser`'s settings link defaulted to `/setting`** while the
    header's defaulted to `/settings`; whichever an app had not routed 404'd. Both
    are `/settings` now, and `logoutUrl` is a prop rather than a hardcoded
    `/logout`.
  - **The Applications Center entry was hidden from every two-app tenant**
    (`listApps.length > 1`). It now shows whenever `appCenterUrl` is set.
  - **Dead props removed**: `baseUrl` on `IGRPTemplateSidebar` and
    `IGRPTemplateAppSwitcher` — both declared in exported types, neither ever
    read. Nothing in the repo passed either.
  - **Newly exported**, all previously unreachable: `useIGRPThemeConfig` (the
    provider shipped without its hook, so the active theme could only be changed
    through the built-in selector), `IGRPThemeProvider`, `IGRPTemplateImage` and
    `igrpIsAllowedBy`.
  - `IGRPTemplateHeader.data` is typed optional, matching the `if (!data) return
null` it already had, and takes a `fallbackLogo` prop — the logo path is a
    contract with the consuming app's `public/`, since this package publishes
    `dist` only.
  - **The header now threads every child's label overrides**, not just
    `navUserLabels`: `commandSearchLabels`, `notificationsLabels`,
    `modeSwitcherLabels`, `breadcrumbHomeLabel` and `breadcrumbEllipsisLabel`.
    Each child owned a catalog that was unreachable through the header, which is
    how apps actually mount them.
  - **`IGRPGuardPage` forwards its 403 copy** — `forbiddenProps`, plus a
    `fallback` that replaces the screen outright. `IGRPForbidden`'s props existed
    and the guard passed none of them.
  - **`IGRPNestedProviders` dropped a `className` prop** it declared and never
    read — the same dead-prop defect removed from the sidebar and app switcher.
  - `useIGRPThemeConfig` threw naming two symbols that do not exist
    (`useThemeConfig`, `ActiveThemeProvider`); harmless while the hook was
    private, and now it is exported.
  - The `toasterConfig` spread on `IGRPToaster` is replaced by explicit props: it
    passed `showToaster` (a framework flag sonner has no use for) through, and
    re-applied raw values _after_ the defaults resolved, so an explicit
    `position: undefined` beat the `'bottom-right'` default.

  ### `@igrp/framework-next-auth`: `useOptionalSession`

  `./client` gains `useOptionalSession` (and the raw `SessionContext` it reads).
  `useSession()` throws without a provider and `useSafeSession` delegates straight
  to it, so neither can serve a component that must also render standalone —
  `IGRPSectionPermissions` does, and was reaching into `next-auth/react` directly
  for the context. It returns `null` for "no provider mounted", which means
  _cannot tell_, not "unauthenticated"; a permission gate must keep its
  server-seeded answer in that case rather than denying. Additive; no existing
  export changes.

  ### `@igrp/framework-next-types`: `menuItems` is optional

  `IGRPSidebarDataArgs.menuItems` is now optional, closing repo `KNOWN-ISSUES` #3.
  It is discarded whenever auth is real — `SidebarDataProvider` replaces it with
  `fetchMenus(appCode)` — so requiring it only forced every production app to
  author an array that is thrown away. `IGRPTemplateSidebar` supplies the `[]`
  default that made the type change safe.

  ### Housekeeping
  - **`src/index.css` removed.** It declared `@import 'tailwindcss'` plus a
    `@theme inline` block and a base layer, was in neither the `exports` map nor
    any import, and was still copied into `dist` — so the only way it could ever
    have been used was to start a second Tailwind build inside a consuming app,
    which `.claude/shared/tailwind-v4.md` forbids. `tokens.css` is unaffected and
    still the `./tokens` entry.
  - **`typecheck` script added**, closing this package's share of repo
    `KNOWN-ISSUES` #1 — the root `pnpm typecheck` now covers three of the four
    framework packages (`@igrp/framework-next` is the last one missing).
  - **`vitest` include widened to `.tsx`**, so a component test no longer requires
    editing the config first. New tests cover the menu tree builder, the
    SSR-safety of external-URL detection, the permission decision, and the build
    pipeline.
  - `withBasePath` / `stripBasePath` were copy-pasted across four files; they now
    live in `lib/utils.ts`.
  - `TODO.md` was empty and is gone. `public/` is not published (`files: ["dist"]`)
    and now carries a README saying so — those assets are a contract with the
    consuming app's own `public/`, resolved by URL from the app's origin, so
    publishing them would ship bytes no consumer can reach.
  - README rewritten: every export name in its tables was wrong (`IGRPHeader`,
    `IGRPSidebar`, `IGRPMenus`, `NestedProviders`, `IGRPModeToggle`, … — none of
    them exist), and it documented a `Node >= 20` / `Next ^15.5.15` requirement
    that does not match `package.json`.
  - Stale comments corrected: `babel.config.cjs` described a React Compiler pass
    over SWC output in `dist/` (there is no SWC step and no dist input), and four
    components carried `src/components/templates/…` paths that have not existed
    for some time.

- 913ff18: Fix the Babel build and a batch of design-system component defects found in review.

  **Build pipeline (affects all three React packages)**

  - Pin the Babel toolchain back to 7.x. `babel-plugin-react-compiler` is built against
    the Babel 7 AST; under `@babel/core` 8 its HIR lowering fails on every destructured
    parameter carrying a default value, and the compiler swallows those errors per
    function and emits the original code. The build stayed green while memoization
    silently disappeared — 443 bailouts across 71 design-system files, with only 67 of
    184 emitted modules keeping a memo cache. Now 8 bailouts across 6 files (genuine
    per-component limitations) and 110 memoized modules.
  - Bump `babel-plugin-react-compiler` to the 1.0.0 stable release.
  - Pin `development: false` on `@babel/preset-react`. On 8 the flag follows
    `api.env()`, and the build scripts set no `NODE_ENV`, so every package emitted
    `react/jsx-dev-runtime` imports in place of `react/jsx-runtime`.
  - Drop the unused `@babel/preset-env` / `@types/babel__preset-env` dev dependencies;
    the shared config deliberately never used them.
  - Add `src/build-pipeline.test.ts`, which asserts on emitted output so neither
    failure can recur unnoticed.

  **Packaging**

  - Move `shadcn` from `dependencies` to `devDependencies`. It is an authoring-time
    CLI that nothing under `src/` imports, and every consuming app was installing it.
  - Pin `cn` and `radix-ui` to exact versions, matching their neighbours.

  **i18n**

  - Add `formList`, `inputFile` and `copyTo` string groups, plus `chat.errorMessage`
    and four `dataTable` filter placeholders. `IGRPFormList`, `IGRPInputFile`,
    `IGRPCopyTo` and the data-table filters hardcoded Portuguese with no override path.
  - Add a `locale` prop to `IGRPI18nProvider` (default `pt-PT`) with a `useIGRPLocale`
    hook and the `IGRP_DEFAULT_LOCALE` constant. `IGRPInputNumber`, the data-table date
    filter and `IGRPPdfViewer` formatted with `Intl`'s runtime-default locale, which
    resolves differently on the server and in the browser and hydrated mismatched.
  - Export `igrpFormatMessage` for catalog strings with `{token}` placeholders.

  **Components**

  - `IGRPFormList`: the first item could not be collapsed — collapsing was
    indistinguishable from "not yet chosen", so it sprang back open. The remove button
    rendered on the last item of a list that refuses to go empty, where clicking it did
    nothing. Standalone mode keyed rows by index, so removing a row re-keyed every row
    after it and lost focus and local state inside `renderItem`. Also drops `forwardRef`
    for React 19 ref-as-prop, removing a cast and a `@ts-expect-error`.
  - `IGRPInputNumber`: `className` was applied to the label as well as the root; it now
    reads the existing `labelClassName` prop. `onChange` now fires with `undefined` when
    the field is cleared — clearing was previously unobservable, and the `onChange` type
    widened to `(value: number | undefined) => void` to match. The `Intl.NumberFormat`
    instance is memoized instead of rebuilt every render, and locale separators are
    cached rather than recomputed per keystroke.
  - `IGRPInputFile`: remove buttons in the dropzone all shared the accessible name
    "Remover"; they now name their file. File rows are keyed by file identity rather
    than index. `maxSize={0}` / `maxFiles={0}` rendered a literal `0`. The dropzone's
    file list now clears on `form.reset()`.
  - `IGRPChat`: a rejected `fetch` escaped as an unhandled rejection and left the
    composer disabled permanently; every exit path now clears the loading state. The
    user avatar icon uses `text-primary-foreground` against its `bg-primary` backdrop.
  - `IGRPTextList`: the staggered reveal leaked one `setTimeout` per item, firing after
    unmount and landing stale indices on a changed list.
  - `IGRPIcon`: an unknown icon name no longer warns during render, and the fallback
    glyph keeps the caller's `size`, `className` and `id` instead of collapsing layout.
  - `IGRPStatsCard`: `{...props}` was spread before the interactive handlers, so a
    caller's `onClick` was silently discarded.
  - Data-table date filter: controlled open state instead of remounting the whole
    popover via `key` to close it.
  - Add `"use client"` to `primitives/carousel`, `primitives/form`, `primitives/sidebar`
    and `theme-provider`, which upstream shadcn ships with it.

  **Lint**

  `pnpm lint` was failing on two upstream shadcn files. The rules they don't satisfy are
  now scoped off in `eslint.config.js` rather than the files being edited, which would
  create permanent drift on every shadcn release.

- 7b437c3: Build with a single Babel pass over `src/`, and fix the React Compiler gate.

  **The bug.** The React Compiler step gated on a literal `'use client'`
  (single-quoted) substring. `design-system` formats with Prettier
  `singleQuote: false`, so its output emits `"use client"` and the gate matched
  nothing — the compiler was a silent no-op across the entire package while the
  build still exited 0. The check is now quote-agnostic.

  **The cause.** The compiler ran as a second Babel pass over `dist/`, so it was
  analysing generated output rather than the code as written — which is both why
  the bug was invisible and why coverage was poor even where the gate did match.
  SWC, `.swcrc`, `dist_optimized` and `swap-dist.mjs` are gone; `build:js` now
  runs Babel once over `src/` (TypeScript strip, JSX, React Compiler) and
  `build:types` emits declarations. Output is unchanged in shape — file-per-module
  ESM at esnext, no bundling, no minification, no `@babel/preset-env` — because
  `templates/demo-v1` consumes `dist/` directly.

  Verified identical across all three packages: same emitted file list, same
  `use client` / `use server` boundaries (zero lost). Memoized modules rose from
  22 to 69 in `design-system` and 11 to 24 in `framework-next-ui`.

  **Also.** The compiler's skip rule tested substrings (`context`, `provider`,
  `index`, ...) against the whole file _path_, excluding every barrel and
  everything under a `providers/` directory regardless of content; it now tests
  the contents for `createContext`. `"use no memo"` remains the per-file opt-out.
  Compiled tests and their `.d.ts` no longer ship in the published tarballs.

- e900763: Fix the `next-types` package boundary and gate its Access Management types against the real DTO contract.

  **`@igrp/framework-next-types`**

  - The manifest advertised `main` / `module` / an `import` condition pointing at `dist/index.js`, which the declaration-only build never emits. `exports` now carries a `types` condition only — no phantom runtime entry.
  - Declared the peers the public surface actually embeds: `IGRPConfigArgs.sessionArgs` is `Partial<SessionProviderProps>`, which is React-typed, so `react` and `next` are now (optional) peers alongside `next-auth`.
  - `declarationMap` was on while `files` shipped `dist` only, so every published `.d.ts.map` pointed at sources that were not in the tarball. `src` now ships too.
  - Realigned the AM types with `@igrp/platform-access-management-client-ts`, which they mirror by hand and had drifted from: `IGRPPermissionArgs.description`, `IGRPRoleArgs.description` / `parentCode` and `IGRPDepartmentArgs.description` accept `null`; `IGRPRoleArgs.name` and `IGRPDepartmentArgs.status` are optional; `IGRPRoleArgs`, `IGRPResourceArgs` and `IGRPResourceItem` carry permission **names** (`string[]`) rather than permission objects; `IGRPResourceArgs.id` / `status` and `IGRPResourceItem.id` are optional; `IGRPFileUrlArgs.expiration` accepts a `Date`.
  - Added `contract/am-contract.ts` plus `pnpm check:contract` (wired into `build`): a build-time assertion that every AM DTO is assignable to its framework counterpart, so this drift cannot recur silently. The AM client is a devDependency and never reaches the published output.
  - `IGRPRoleDepartmentArgs` is now exported from the barrel — it is the element type of the required `IGRPMenuItemArgs.roles` but could not be named by consumers.
  - `IGRPHeaderDataArgs`: the eight `show*` flags are optional (default `false`, matching the renderer's existing truthiness checks) instead of all required.
  - `IGRPNotificationArgs.timestamp` accepts `string | Date`; ISO 8601 strings are now the documented form.
  - Marked the unused pure AM mirrors `@deprecated` in favour of the client's own DTOs: `IGRPResourceArgs`, `IGRPResourceItem`, `IGRPResourceType`, `IGRPGlobalConfigurationArgs`, `IGRPConfigurationType`, `IGRPFileUrlArgs`, `IGRPRoleUserArgs`.
  - `IGRPConfigArgs.layoutMockData` references `IGRPMockDataAsync` instead of re-declaring it inline; `Session` is imported from the `@igrp/framework-next-auth/session` subpath rather than the root barrel.
  - Added the missing `LICENSE`, and corrected a README that documented type names which do not exist (`IGRPConfig`, `IGRPSidebarConfig`, `IGRPHeaderConfig`), a `Session`/`JWT` re-export that does not happen, and the wrong Node/next-auth ranges.

  **`@igrp/framework-next`**

  - Dropped the unchecked `as IGRPStatus` / `as IGRPMenuType` / `as IGRPTargetType` casts from the application and menu mappers. TypeScript accepts a string enum where its literal union is expected, so the casts were never load-bearing — they only hid drift, and the contract gate now proves the assignment is sound.
  - `mapApplication` no longer silently drops `lastAccess`.

  **`@igrp/framework-next-auth`**

  - Split the type-check and emit configs. `tsconfig.json` carried `composite: true`, `noEmit: false` and `outDir: ./dist` on a package whose `dist/` is produced entirely by tsup, so any stray `tsc` or `tsc -b` in the package wrote a second, competing build over the tsup output. It is now type-check-only (`noEmit`, non-composite) with a `typecheck` script; `tsconfig.build.json` remains the composite, declaration-only emitting config. tsup's `dts` pass pins `noEmit: false` so the new config cannot silence declaration output — the `dist-contract` suite is what catches that if it regresses. No change to the published build.

  **`@igrp/framework-next-ui`**

  - `IGRPTemplateNotifications` called `.toLocaleString()` straight on `timestamp`, which throws when notifications come from a JSON API (a string, not a `Date`), and formatted with the ambient locale and time zone, producing a hydration mismatch on every row. It now accepts both forms, renders inside a `<time dateTime>` element, takes a `locale` prop (default `pt-PT`), and renders empty rather than `Invalid Date` for unparseable input.

- Updated dependencies [a0e6d3d]
- Updated dependencies [23343a3]
- Updated dependencies [4b5338f]
- Updated dependencies [147f51a]
- Updated dependencies [1eadf0f]
- Updated dependencies [ccfaeec]
- Updated dependencies [39eb67c]
- Updated dependencies [23343a3]
- Updated dependencies [90d5a73]
- Updated dependencies [8a6ecbe]
- Updated dependencies [1237546]
- Updated dependencies [342a9ba]
- Updated dependencies [6fc5bad]
- Updated dependencies [1237546]
- Updated dependencies [6fc5bad]
- Updated dependencies [55d4edf]
- Updated dependencies [6fc5bad]
- Updated dependencies [147f51a]
- Updated dependencies [913ff18]
- Updated dependencies [7b437c3]
- Updated dependencies [75fd1bc]
- Updated dependencies [e900763]
  - @igrp/framework-next-ui@0.2.0-beta.1
  - @igrp/framework-next-types@0.2.0-beta.1
  - @igrp/framework-next-auth@0.2.0-beta.1

## 0.2.0-beta.0

### Minor Changes

- Start the `0.2.0-beta` pre-release line (from `0.1.0-beta.*`). No code changes relative to the last `0.1.0-beta` build on this branch.

## 0.1.0-beta.172

### Patch Changes

- - Framework packages no longer declare their internal `@igrp/*` siblings as exact-version peer dependencies. They are regular dependencies again, so installing or upgrading a single framework package no longer emits unmet-peer warnings across the whole set.
  - `@igrp/framework-next` widens its `zod` peer range from the exact `4.5.0` to `^4.5.0`, so an app on any `4.5.x` (the template ships `4.5.4`) satisfies it.
  - `@igrp/template-migrator` ships migration `30-resync-beta166-deps`, which carries a CLI-upgraded app's dependency set forward to the beta.166 framework release — including `zod`, `react-hook-form`, `@tanstack/react-query` and `@types/react-dom`, which no earlier migration had ever pinned.
- fd98d4c: - `cn()` is now backed by the official `cn` package instead of `clsx` + `tailwind-merge`; the exported API is unchanged for consumers.
  - Resizable primitives updated to the react-resizable-panels v4 API (`Group`/`Separator`, `aria-orientation` variants); the drag handle grip icon is replaced by a slimmer bar.
  - Build configuration fixes for `next-auth` (TypeScript deprecation flag) and `template-migrator` (explicit `node` types).
- feat(header): inject consumer components into the template header via `headerSlots`

  `IGRPLayoutFull` accepts a new `headerSlots` prop, letting an app render its own
  components in positions the framework owns: `start` (left region, after the
  logo/title), and `search`, `notifications`, `settings` and `actions` in the right
  cluster. `IGRPTemplateHeader` gains the matching `slots` prop and exports the
  `IGRPHeaderSlots` type.

  The framework still fetches and owns all header data — user, logo, breadcrumbs,
  sidebar trigger. A slot only replaces what renders in its position. `showSearch`,
  `showNotifications` and `showSettings` continue to gate their positions; `start`
  and `actions` are gated by the presence of the node. Each slot renders inside its
  own `<Suspense>`, so an async Server Component slot cannot delay the rest of the
  bar. Supplying a `notifications` slot also suppresses nav-user's link-only
  Notifications entry, which the injected component doesn't own.

  Also fixes the built-in command palette, which `IGRPTemplateHeader` mounted with
  no `commands` prop — `⌘K` opened a palette that could never contain anything. The
  template now supplies a menu-derived palette through the `search` slot, shipped as
  template migration `34-header-slots-and-app-search`.

- Library packaging hygiene across all published packages:

  - `@igrp/framework-next`: `next`, `react`, `react-dom` moved from `dependencies` to `peerDependencies` (range-based) — prevents duplicate React copies in consumer apps.
  - All packages: exact-pinned `peerDependencies` relaxed to caret ranges (`react ^19.2.0`, `next ^15.5.0`, `next-auth ^4.24.0`, `zod ^4.4.0`, etc.) so consumers on newer patch/minor versions no longer get unmet-peer errors.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`: `tailwindcss` moved to `devDependencies` (Tailwind compiles in the consuming app); unused `zod` dependency removed from `next-ui`; duplicated `publishConfig.exports` removed.
  - `@igrp/framework-next-types`: added an `exports` map (blocks deep imports into `dist/`, consistent with the other packages).
  - `@igrp/framework-next`, `@igrp/template-migrator`: `types` condition now listed first in `exports`.
  - `@igrp/template-migrator`: added `license`, `author`, top-level `types`, `publishConfig.tag`/`access`; `clean` now uses cross-platform `rimraf`.
  - All packages: added `repository`/`homepage`/`bugs` metadata, normalized `engines.node` to `>=22`, added `./package.json` export.

- Permissions hardening: server-action claims recovery + live client claims

  **`@igrp/framework-next`**

  - `igrpGetClaims()` now recovers the access token from the session cookie when no
    `AsyncLocalStorage` store was established, and seeds the store so the Access
    Management client works in the same call. Previously, calling `igrpAuthorize()`
    from a Server Action or Route Handler denied **every** user — super admins
    included — because the token was only reachable through a store that a fresh
    async context never enters. The recovery uses `getToken` + cookies (not
    `getServerSession`, which needs the app's `NextAuthOptions` and would return a
    session with no `accessToken`), behind dynamic imports so the module graph is
    unchanged for existing importers.
  - `igrpGetClaims()` no longer swallows Next.js control-flow signals. The
    cookie-recovery path can raise the static-render bailout (`cookies()` read
    during prerender), `redirect()`, or `forbidden()`; these are now re-thrown
    instead of being converted into a claims error state, so Next still marks the
    route dynamic rather than failing the build with a confusing 5xx. A genuine
    cookie/JWT failure (no `digest`) still fail-closes as before.
  - Dev-only diagnostic: `igrpGetClaims()` warns once per request when a
    non-super-admin token carries no `org` claim, which silently denies every
    bare-name permission check and is otherwise indistinguishable from a real
    denial.
  - `igrpAssertAuthorize` is documented as **pages only** — an action has no
    `forbidden.tsx` boundary, so use `igrpAuthorize` there.

  **`@igrp/framework-next-ui`**

  - `IGRPSectionPermissions` now re-decodes claims from the live session instead of
    freezing the server-seeded value for the whole page load. The seeded prop only
    ever arrived once per full page load (token rotation does not call
    `router.refresh()`, and shared layouts do not re-render on client navigation),
    so client gating answered from login-time claims until a reload. Guarded three
    ways: no `SessionProvider` mounted → keep the seeded state (read via
    `SessionContext`, because `useSession()` throws without a provider); session
    `loading` → keep the seeded state; non-JWT token (preview mode) → keep the
    seeded state. `setState` now sets an explicit override, the seam for a future
    active-role switch.
  - `IGRPForbidden` gains a "Voltar à Página Inicial" action, matching
    `IGRPTemplateNotFound`'s pattern (`IGRPButton asChild` + `next/link`, so
    `basePath` is applied automatically). Label and destination are overridable
    via the new `homeLabel` / `homeHref` props; pass `homeHref={null}` to render
    no action when the surrounding shell already offers navigation.

  **`@igrp/framework-next-types`**

  - New `IGRPPermissionCatalogEntry` (`{ name, description?, enabled }`) — a
    permission an app **declares** for registration in the Access Management
    catalog. Deliberately distinct from `IGRPPermissionArgs`, which is the record
    AM _returns_ (it carries AM's `id`, `status` and `departmentCode`), and from a
    permission **claim** on the access token. Registering an entry does not make
    it checkable.
  - New `apiManagementConfig.syncPermissions` (default `false`) and
    `apiManagementConfig.onCodePermissions`.

  **`@igrp/framework-next` — permission catalog sync**

  - New `igrpSyncPermissions`, wired as a fourth arm of the existing startup-sync
    pipeline alongside routes and menus. Gated by `syncPermissions` on top of the
    existing `syncAccess` / `previewMode` gates, so enabling the capability cannot
    make an existing deployment start writing to the shared AM without opting in.
  - Idempotent upsert keyed on `name`; entries removed from the catalog are not
    deleted in AM. An empty catalog is skipped rather than sent as an empty upsert.
  - `planAccessManagementSync` validates catalog names against
    `^[A-Za-z0-9._-]{1,255}$` and **skips** malformed entries with a warning
    instead of throwing — one bad name should not stop an app from booting. It
    also warns off-production when a catalog name contains a dot, because
    `claimsAllow` treats such a name as already department-qualified and a
    bare-name check would silently deny.
  - `id` is omitted from the wire payload rather than sent as `0`, which a backend
    matching on id could misread as an update.

  Both permission-gating changes above are additive: each affects only states that
  previously failed outright.

- - Fix the header's sidebar-toggle button still rendering when `IGRPLayoutFull` is configured with `showSidebar={false}` — the trigger is now hidden whenever there's no sidebar to toggle, instead of only depending on the app's own header config.
- - Fixed `fetchMenusAction`, `fetchCurrentUserAction`, `fetchAppsByUserAction`, and `fetchAppByCodeAction` swallowing the redirect to `/login` that `fetchMenus`/`fetchCurrentUser`/`fetchAppsByUser`/`fetchAppByCode` trigger on a 401/403 from the access-management API — a generic `catch` was flattening Next's internal `NEXT_REDIRECT` control-flow error into a plain `ActionResult` failure instead of letting the redirect happen. These actions now use `unstable_rethrow` so Next's own redirect/not-found signals propagate correctly.
  - `revalidateMenusAction`/`revalidateAppsAction` no longer call `revalidateTag` on tags that nothing ever sets — a no-op left over from an earlier caching design. They're now explicit no-ops; data freshness continues to come from the caller's `router.refresh()` (see `useLayoutData`).
- - Fix `IGRPLayoutFull` header/sidebar data providers failing to load the current user, menus, or apps with an "Invalid URL" error — the access-client credentials (token/baseUrl) weren't reliably reaching those providers once rendered inside their `<Suspense>` boundaries.
- Updated dependencies
- Updated dependencies [fd98d4c]
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @igrp/framework-next-types@0.1.0-beta.149
  - @igrp/framework-next-ui@0.1.0-beta.168
  - @igrp/framework-next-auth@0.1.0-beta.146

## 0.1.0-beta.171

### Patch Changes

- @igrp/framework-next-ui@0.1.0-beta.167

## 0.1.0-beta.170

### Patch Changes

- bc0ddb6: feat(header): inject consumer components into the template header via `headerSlots`

  `IGRPLayoutFull` accepts a new `headerSlots` prop, letting an app render its own
  components in positions the framework owns: `start` (left region, after the
  logo/title), and `search`, `notifications`, `settings` and `actions` in the right
  cluster. `IGRPTemplateHeader` gains the matching `slots` prop and exports the
  `IGRPHeaderSlots` type.

  The framework still fetches and owns all header data — user, logo, breadcrumbs,
  sidebar trigger. A slot only replaces what renders in its position. `showSearch`,
  `showNotifications` and `showSettings` continue to gate their positions; `start`
  and `actions` are gated by the presence of the node. Each slot renders inside its
  own `<Suspense>`, so an async Server Component slot cannot delay the rest of the
  bar. Supplying a `notifications` slot also suppresses nav-user's link-only
  Notifications entry, which the injected component doesn't own.

  Also fixes the built-in command palette, which `IGRPTemplateHeader` mounted with
  no `commands` prop — `⌘K` opened a palette that could never contain anything. The
  template now supplies a menu-derived palette through the `search` slot, shipped as
  template migration `34-header-slots-and-app-search`.

- Updated dependencies [bc0ddb6]
  - @igrp/framework-next-ui@0.1.0-beta.166

## 0.1.0-beta.169

### Patch Changes

- Updated dependencies [5c3ceba]
- Updated dependencies [a57d25e]
  - @igrp/framework-next-ui@0.1.0-beta.165

## 0.1.0-beta.168

### Patch Changes

- Updated dependencies [5a4ec99]
  - @igrp/framework-next-ui@0.1.0-beta.164

## 0.1.0-beta.167

### Patch Changes

- 658e6b8: - Framework packages no longer declare their internal `@igrp/*` siblings as exact-version peer dependencies. They are regular dependencies again, so installing or upgrading a single framework package no longer emits unmet-peer warnings across the whole set.
  - `@igrp/framework-next` widens its `zod` peer range from the exact `4.5.0` to `^4.5.0`, so an app on any `4.5.x` (the template ships `4.5.4`) satisfies it.
  - `@igrp/template-migrator` ships migration `30-resync-beta166-deps`, which carries a CLI-upgraded app's dependency set forward to the beta.166 framework release — including `zod`, `react-hook-form`, `@tanstack/react-query` and `@types/react-dom`, which no earlier migration had ever pinned.
- Updated dependencies [658e6b8]
  - @igrp/framework-next-types@0.1.0-beta.148
  - @igrp/framework-next-ui@0.1.0-beta.163

## 0.1.0-beta.166

### Patch Changes

- f3e0c00: Library packaging hygiene across all published packages:

  - `@igrp/framework-next`: `next`, `react`, `react-dom` moved from `dependencies` to `peerDependencies` (range-based) — prevents duplicate React copies in consumer apps.
  - All packages: exact-pinned `peerDependencies` relaxed to caret ranges (`react ^19.2.0`, `next ^15.5.0`, `next-auth ^4.24.0`, `zod ^4.4.0`, etc.) so consumers on newer patch/minor versions no longer get unmet-peer errors.
  - `@igrp/igrp-framework-react-design-system`, `@igrp/framework-next-ui`: `tailwindcss` moved to `devDependencies` (Tailwind compiles in the consuming app); unused `zod` dependency removed from `next-ui`; duplicated `publishConfig.exports` removed.
  - `@igrp/framework-next-types`: added an `exports` map (blocks deep imports into `dist/`, consistent with the other packages).
  - `@igrp/framework-next`, `@igrp/template-migrator`: `types` condition now listed first in `exports`.
  - `@igrp/template-migrator`: added `license`, `author`, top-level `types`, `publishConfig.tag`/`access`; `clean` now uses cross-platform `rimraf`.
  - All packages: added `repository`/`homepage`/`bugs` metadata, normalized `engines.node` to `>=22`, added `./package.json` export.

- 9e15f16: Permissions hardening: server-action claims recovery + live client claims

  **`@igrp/framework-next`**

  - `igrpGetClaims()` now recovers the access token from the session cookie when no
    `AsyncLocalStorage` store was established, and seeds the store so the Access
    Management client works in the same call. Previously, calling `igrpAuthorize()`
    from a Server Action or Route Handler denied **every** user — super admins
    included — because the token was only reachable through a store that a fresh
    async context never enters. The recovery uses `getToken` + cookies (not
    `getServerSession`, which needs the app's `NextAuthOptions` and would return a
    session with no `accessToken`), behind dynamic imports so the module graph is
    unchanged for existing importers.
  - `igrpGetClaims()` no longer swallows Next.js control-flow signals. The
    cookie-recovery path can raise the static-render bailout (`cookies()` read
    during prerender), `redirect()`, or `forbidden()`; these are now re-thrown
    instead of being converted into a claims error state, so Next still marks the
    route dynamic rather than failing the build with a confusing 5xx. A genuine
    cookie/JWT failure (no `digest`) still fail-closes as before.
  - Dev-only diagnostic: `igrpGetClaims()` warns once per request when a
    non-super-admin token carries no `org` claim, which silently denies every
    bare-name permission check and is otherwise indistinguishable from a real
    denial.
  - `igrpAssertAuthorize` is documented as **pages only** — an action has no
    `forbidden.tsx` boundary, so use `igrpAuthorize` there.

  **`@igrp/framework-next-ui`**

  - `IGRPSectionPermissions` now re-decodes claims from the live session instead of
    freezing the server-seeded value for the whole page load. The seeded prop only
    ever arrived once per full page load (token rotation does not call
    `router.refresh()`, and shared layouts do not re-render on client navigation),
    so client gating answered from login-time claims until a reload. Guarded three
    ways: no `SessionProvider` mounted → keep the seeded state (read via
    `SessionContext`, because `useSession()` throws without a provider); session
    `loading` → keep the seeded state; non-JWT token (preview mode) → keep the
    seeded state. `setState` now sets an explicit override, the seam for a future
    active-role switch.
  - `IGRPForbidden` gains a "Voltar à Página Inicial" action, matching
    `IGRPTemplateNotFound`'s pattern (`IGRPButton asChild` + `next/link`, so
    `basePath` is applied automatically). Label and destination are overridable
    via the new `homeLabel` / `homeHref` props; pass `homeHref={null}` to render
    no action when the surrounding shell already offers navigation.

  **`@igrp/framework-next-types`**

  - New `IGRPPermissionCatalogEntry` (`{ name, description?, enabled }`) — a
    permission an app **declares** for registration in the Access Management
    catalog. Deliberately distinct from `IGRPPermissionArgs`, which is the record
    AM _returns_ (it carries AM's `id`, `status` and `departmentCode`), and from a
    permission **claim** on the access token. Registering an entry does not make
    it checkable.
  - New `apiManagementConfig.syncPermissions` (default `false`) and
    `apiManagementConfig.onCodePermissions`.

  **`@igrp/framework-next` — permission catalog sync**

  - New `igrpSyncPermissions`, wired as a fourth arm of the existing startup-sync
    pipeline alongside routes and menus. Gated by `syncPermissions` on top of the
    existing `syncAccess` / `previewMode` gates, so enabling the capability cannot
    make an existing deployment start writing to the shared AM without opting in.
  - Idempotent upsert keyed on `name`; entries removed from the catalog are not
    deleted in AM. An empty catalog is skipped rather than sent as an empty upsert.
  - `planAccessManagementSync` validates catalog names against
    `^[A-Za-z0-9._-]{1,255}$` and **skips** malformed entries with a warning
    instead of throwing — one bad name should not stop an app from booting. It
    also warns off-production when a catalog name contains a dot, because
    `claimsAllow` treats such a name as already department-qualified and a
    bare-name check would silently deny.
  - `id` is omitted from the wire payload rather than sent as `0`, which a backend
    matching on id could misread as an update.

  Both permission-gating changes above are additive: each affects only states that
  previously failed outright.

- Updated dependencies [f3e0c00]
- Updated dependencies [f3e0c00]
- Updated dependencies [9e15f16]
  - @igrp/framework-next-ui@0.1.0-beta.162
  - @igrp/framework-next-auth@0.1.0-beta.145
  - @igrp/framework-next-types@0.1.0-beta.147

## 0.1.0-beta.165

### Patch Changes

- - Fixed `fetchMenusAction`, `fetchCurrentUserAction`, `fetchAppsByUserAction`, and `fetchAppByCodeAction` swallowing the redirect to `/login` that `fetchMenus`/`fetchCurrentUser`/`fetchAppsByUser`/`fetchAppByCode` trigger on a 401/403 from the access-management API — a generic `catch` was flattening Next's internal `NEXT_REDIRECT` control-flow error into a plain `ActionResult` failure instead of letting the redirect happen. These actions now use `unstable_rethrow` so Next's own redirect/not-found signals propagate correctly.
  - `revalidateMenusAction`/`revalidateAppsAction` no longer call `revalidateTag` on tags that nothing ever sets — a no-op left over from an earlier caching design. They're now explicit no-ops; data freshness continues to come from the caller's `router.refresh()` (see `useLayoutData`).

## 0.1.0-beta.164

### Patch Changes

- Updated dependencies [22b57b3]
  - @igrp/framework-next-ui@0.1.0-beta.161

## 0.1.0-beta.163

### Patch Changes

- ab6b8c9: - Fix the header's sidebar-toggle button still rendering when `IGRPLayoutFull` is configured with `showSidebar={false}` — the trigger is now hidden whenever there's no sidebar to toggle, instead of only depending on the app's own header config.

## 0.1.0-beta.162

### Patch Changes

- 439f8c0: - Fix `IGRPLayoutFull` header/sidebar data providers failing to load the current user, menus, or apps with an "Invalid URL" error — the access-client credentials (token/baseUrl) weren't reliably reaching those providers once rendered inside their `<Suspense>` boundaries.

## 0.1.0-beta.161

### Patch Changes

- Updated dependencies [19a6edc]
  - @igrp/framework-next-ui@0.1.0-beta.160

## 0.1.0-beta.160

### Patch Changes

- Updated dependencies [2d9bdef]
  - @igrp/framework-next-ui@0.1.0-beta.159

## 0.1.0-beta.159

### Patch Changes

- 3847b8b: Add token-claims permission gating: `decodeIgrpClaims`/`claimsAllow` (`@igrp/framework-next-auth/claims`), server helpers `igrpGetClaims`/`igrpAuthorize`/`igrpAssertAuthorize` (`@igrp/framework-next`), and client `IGRPSectionPermissions`/`usePermissions`/`IGRPAuthorization`/`IGRPGuardPage`/`IGRPForbidden` (`@igrp/framework-next-ui`).
- 0467f47: Require Node `>=22` (`engines.node`), aligning with the rest of the framework (the repo standard is Node 22, and `@igrp/framework-next-types` already requires it). This package previously still advertised `>=20`.
- 4069ab8: Sanitize the client-controlled `x-current-path` header through
  `sanitizeRedirectUrl` before reflecting it into the `/login?callbackUrl=`
  redirect in `fetchMenus`, `fetchAppsByUser`, `fetchAppByCode`, and
  `fetchCurrentUser`. Prevents an open-redirect when a consumer's login page
  trusts the framework-built callbackUrl.
- a15db8b: Data hooks (`fetchMenus`, `fetchAppsByUser`, `fetchAppByCode`,
  `fetchCurrentUser`): switch to request-scoped React `cache()` reading the
  token inside (no token-in-cache-key, no cross-user leak), and rethrow
  non-401/403 failures so transient/server errors hit the error boundary
  instead of rendering an empty layout.
- 41d8a51: `mapMenu` no longer casts `menu.id as number` — propagates the real
  optionality now that `IGRPMenuItemArgs.id` is optional.
- 62c2933: `igrpGetAccessClient` now requires a non-empty token (not just baseUrl),
  throwing the clear "not configured" error instead of issuing `Authorization:
Bearer ` (empty). `fetchAppByCode` selects the exact `code` match from the
  list response instead of blindly taking `[0]`.
- Updated dependencies [ffa6994]
- Updated dependencies [3847b8b]
- Updated dependencies [a274c6e]
- Updated dependencies [770c1bc]
- Updated dependencies [efdf17d]
- Updated dependencies [770c1bc]
- Updated dependencies [c9cd44b]
- Updated dependencies [41d8a51]
- Updated dependencies [41d8a51]
- Updated dependencies [3b91dc2]
- Updated dependencies [3b808b8]
- Updated dependencies [689b5ac]
- Updated dependencies [7d48f03]
- Updated dependencies [eac3eca]
  - @igrp/framework-next-ui@0.1.0-beta.158
  - @igrp/framework-next-auth@0.1.0-beta.144
  - @igrp/framework-next-types@0.1.0-beta.146

## 0.1.0-beta.158

### Patch Changes

- Updated dependencies [7d72168]
  - @igrp/framework-next-ui@0.1.0-beta.157

## 0.1.0-beta.157

### Patch Changes

- @igrp/framework-next-ui@0.1.0-beta.156

## 0.1.0-beta.156

### Patch Changes

- Updated dependencies [faf18ec]
  - @igrp/framework-next-ui@0.1.0-beta.155

## 0.1.0-beta.155

### Patch Changes

- 5b335b8: chore: route data-fetch error logging in the layout hooks (menus, applications, user) through the package `logger` instead of bare `console.error`, for consistent `[Error]` prefixes and dev-only stack traces.
- Updated dependencies [5b335b8]
- Updated dependencies [5b335b8]
  - @igrp/framework-next-types@0.1.0-beta.145
  - @igrp/framework-next-ui@0.1.0-beta.154
  - @igrp/framework-next-auth@0.1.0-beta.143

## 0.1.0-beta.154

### Patch Changes

- Updated dependencies [cb57954]
  - @igrp/framework-next-ui@0.1.0-beta.153

## 0.1.0-beta.153

### Patch Changes

- fc2fe20: - `next-auth`: add `console.error` diagnostics when introspection marks the refresh token inactive or when `refreshOidcAccessToken` returns an error flag or throws — makes login-loop root causes visible in server logs
  - `next`: replace `unstable_cache` with `React.cache()` in `use-user` — prevents stale 401s caused by rotating access tokens being embedded in the `unstable_cache` key
- Updated dependencies [fc2fe20]
  - @igrp/framework-next-auth@0.1.0-beta.142
  - @igrp/framework-next-types@0.1.0-beta.144
  - @igrp/framework-next-ui@0.1.0-beta.152

## 0.1.0-beta.152

### Patch Changes

- af28e9a: feat(ds): add asChild prop to IGRPButton for Slot-based rendering
- Updated dependencies [af28e9a]
  - @igrp/framework-next-ui@0.1.0-beta.151

## 0.1.0-beta.151

### Patch Changes

- Updated dependencies [a9b2297]
- Updated dependencies [a9b2297]
- Updated dependencies [331debd]
- Updated dependencies [e51050a]
  - @igrp/framework-next-ui@0.1.0-beta.150
  - @igrp/framework-next-auth@0.1.0-beta.141
  - @igrp/framework-next-types@0.1.0-beta.143

## 0.1.0-beta.150

### Patch Changes

- ca731c7: `igrpBuildConfig` now canonicalizes `appCode` (trim + uppercase) in the returned config, so the Access Management sync and the read paths (menu/app fetch hooks and their cache keys) always see the same uppercase form. Previously only the sync path normalized, so a lowercase `IGRP_APP_CODE` could register the app as `APP_X` while reads queried `app_x`. Configs whose `appCode` is already canonical are returned unchanged (same object identity).
- 455138a: Access Management sync now accepts `IGRP_APP_CODE` in any case and normalizes it to uppercase (the AM canonical form) before validation, matching the documented case-insensitive contract. Previously, lowercase app codes were rejected with `IGRP_ACCESS_MANAGEMENT_CONFIG_MISSING`.
- d861e16: `igrpBuildConfig` now validates the full config shape with a Zod schema, enforcing the previously documentation-only invariants: `previewMode`/`syncAccess` must be booleans, `layoutMockData` getters must be functions, `apiManagementConfig.baseUrl` is required when preview is off, and `serviceId`/`m2mClientId`/`m2mClientSecret`/`appCode` are required when sync is on outside preview. Failures throw `IgrpConfigError` with field-level context and a stable code (new code: `IGRP_CONFIG_INVALID`). Valid configs — including minimal preview-mode configs — are unaffected.
- Updated dependencies [5ebe890]
  - @igrp/framework-next-auth@0.1.0-beta.140
  - @igrp/framework-next-ui@0.1.0-beta.149
  - @igrp/framework-next-types@0.1.0-beta.142

## 0.1.0-beta.149

### Patch Changes

- Updated dependencies [5c14726]
  - @igrp/framework-next-ui@0.1.0-beta.148

## 0.1.0-beta.148

### Patch Changes

- Updated dependencies [4e0137a]
  - @igrp/framework-next-auth@0.1.0-beta.139
  - @igrp/framework-next-types@0.1.0-beta.141
  - @igrp/framework-next-ui@0.1.0-beta.147

## 0.1.0-beta.147

### Patch Changes

- Updated dependencies
  - @igrp/framework-next-auth@0.1.0-beta.138
  - @igrp/framework-next-types@0.1.0-beta.140
  - @igrp/framework-next-ui@0.1.0-beta.146

## 0.1.0-beta.146

### Patch Changes

- Updated dependencies
  - @igrp/framework-next-auth@0.1.0-beta.137
  - @igrp/framework-next-types@0.1.0-beta.139
  - @igrp/framework-next-ui@0.1.0-beta.145

## 0.1.0-beta.145

### Patch Changes

- @igrp/framework-next-ui@0.1.0-beta.144

## 0.1.0-beta.144

### Patch Changes

- Updated dependencies [7a89144]
  - @igrp/framework-next-auth@0.1.0-beta.136
  - @igrp/framework-next-types@0.1.0-beta.138
  - @igrp/framework-next-ui@0.1.0-beta.143

## 0.1.0-beta.143

### Patch Changes

- 6b42572: - Coordinated maintenance release: bump all framework packages to the next beta to keep versions aligned across the framework.
- Updated dependencies [6b42572]
  - @igrp/framework-next-auth@0.1.0-beta.135
  - @igrp/framework-next-types@0.1.0-beta.137
  - @igrp/framework-next-ui@0.1.0-beta.142

## 0.1.0-beta.142

### Patch Changes

- @igrp/framework-next-ui@0.1.0-beta.141

## 0.1.0-beta.141

### Patch Changes

- ba91edb: feat: gate menu-role sync on `IGRP_SYNC_ON_CODE_MENU_ROLES`

  The on-code menu push can now control the `syncRoles` argument of
  `client.m2m.syncApplicationMenus(appCode, menus, syncRoles)`.
  - **next-types**: new optional `apiManagementConfig.syncOnCodeMenuRoles?: boolean`. Defaults to `true` (matching the AM client default) when omitted.
  - **next**: `igrpSyncMenus` now requires a `syncRoles` arg and forwards it as the third parameter of `syncApplicationMenus`; `planAccessManagementSync` derives `syncOnCodeMenuRoles` from config (`true` unless explicitly `false`) and `igrpStartupSync` threads it through.

  Only consulted when the on-code menu push actually runs (`IGRP_SYNC_ON_CODE_MENUS=true` plus the outer `IGRP_SYNC_ACCESS` / `IGRP_PREVIEW_MODE` gates). Outer gating is unchanged.

- Updated dependencies [b88c4b1]
- Updated dependencies [7fb20b6]
- Updated dependencies [ba91edb]
  - @igrp/framework-next-auth@0.1.0-beta.134
  - @igrp/framework-next-ui@0.1.0-beta.140
  - @igrp/framework-next-types@0.1.0-beta.136

## 0.1.0-beta.140

### Patch Changes

- Updated dependencies [f89e1ab]
- Updated dependencies [ec48e46]
- Updated dependencies [ec48e46]
  - @igrp/framework-next-auth@0.1.0-beta.133
  - @igrp/framework-next-ui@0.1.0-beta.139
  - @igrp/framework-next-types@0.1.0-beta.135

## 0.1.0-beta.139

### Patch Changes

- 123e361: feat(next): gate AM menu push on `IGRP_SYNC_ON_CODE_MENUS`

  `igrpSyncMenus` now requires a `syncEnabled` arg. When `false`, the push is skipped and a `console.info` line is emitted. `IGRPRootLayout` sources the push payload from `apiManagementConfig.onCodeMenus` instead of the AM-loaded sidebar menus, so the push is meaningful (template-defined array → AM) rather than a no-op echo.

  Outer sync gating on `IGRP_SYNC_ACCESS` / `IGRP_PREVIEW_MODE` is unchanged.

- c92930a: test(next): add regression test for sync-plan menu source

  Pins `planAccessManagementSync` behavior: `menus` passes through from `args.menus` verbatim, `syncOnCodeMenus` narrows to `false` when omitted and `true` when explicitly set, and the planner returns `null` in preview mode regardless of other settings. Guards against accidental reversion of the on-code-menus push payload source.

- Updated dependencies [12cc11b]
- Updated dependencies [12cc11b]
- Updated dependencies [0cdef39]
- Updated dependencies [12cc11b]
- Updated dependencies [cc40fef]
- Updated dependencies [cc40fef]
- Updated dependencies [12cc11b]
- Updated dependencies [123e361]
  - @igrp/framework-next-auth@0.1.0-beta.132
  - @igrp/framework-next-types@0.1.0-beta.134
  - @igrp/framework-next-ui@0.1.0-beta.138

## 0.1.0-beta.138

### Patch Changes

- Updated dependencies [1d4a0b7]
  - @igrp/framework-next-ui@0.1.0-beta.137

## 0.1.0-beta.137

### Patch Changes

- 2196ef8: feat(next)!: OAuth2 `client_credentials` for AM sync + fail-fast config validation

  The Access Management startup sync now authenticates to the AM API using OAuth2 `client_credentials` instead of a static M2M token. Three structural improvements ride along:
  - **Single shared `AccessManagementClient` per process** (`lib/sync-client.ts`) keyed by `${baseUrl}|${clientId}`. Previously each sync phase (application/routes/menus) built its own client, defeating the token cache. Now one OAuth2 token is fetched per process lifetime and shared across all three phases.
  - **Validation at render time** (`lib/sync-plan.ts`). `planAccessManagementSync` runs synchronously inside `IGRPRootLayout` and throws `IgrpConfigError('IGRP_ACCESS_MANAGEMENT_CONFIG_MISSING')` when required env vars are missing or malformed (whitespace, invalid identifier shape). Misconfigured environments now fail with a clear error in `global-error.tsx` on the first request, instead of an opaque 4xx from the AM server buried in a post-stream `console.error`.
  - **`igrpStartupSync` is a pure executor.** Takes a pre-validated plan; never inspects env vars; can't throw `IgrpConfigError`. Network/runtime errors are caught, logged as structured JSON (`event: 'igrp.am.sync_failed'`, never logging credentials), and the per-process mutex resets so the next request can retry.
  - **Preview-mode interlock.** When `IGRP_PREVIEW_MODE=true` and `IGRP_SYNC_ACCESS=true` are both set (almost always a developer-config slip), the framework emits a `console.warn` and skips sync.

  **Breaking** (consumed via `@igrp/framework-next-types` `apiManagementConfig` shape change):
  - `m2mToken` removed → use `m2mClientId` + `m2mClientSecret`.
  - `m2mServiceId` renamed → `serviceId`.
  - `syncOnCodeMenus` removed (was dead config).

  Internal modules `sync-application`, `sync-routes`, `sync-menus` now accept a shared `client` arg instead of building their own; their signatures changed but they're not part of the public API.

  All sync modules now `import 'server-only'` for compile-time defense against accidental client-bundle inclusion.

- Updated dependencies [b9c286f]
- Updated dependencies [2a0ef32]
- Updated dependencies [2196ef8]
- Updated dependencies [2a0ef32]
  - @igrp/framework-next-ui@0.1.0-beta.136
  - @igrp/framework-next-auth@0.1.0-beta.131
  - @igrp/framework-next-types@0.1.0-beta.133

## 0.1.0-beta.136

### Patch Changes

- Updated dependencies [73b0e36]
  - @igrp/framework-next-ui@0.1.0-beta.135

## 0.1.0-beta.135

### Patch Changes

- Updated dependencies [3cbddca]
  - @igrp/framework-next-ui@0.1.0-beta.134

## 0.1.0-beta.134

### Patch Changes

- Updated dependencies
- Updated dependencies [819f3b4]
  - @igrp/framework-next-auth@0.1.0-beta.130
  - @igrp/framework-next-ui@0.1.0-beta.133
  - @igrp/framework-next-types@0.1.0-beta.132

## 0.1.0-beta.133

### Patch Changes

- 56b14c3: Add `showSidebar` prop to `IGRPLayoutFull` to render header-only chrome without a sidebar.

  `IGRPRootProvidersFull` now accepts `sidebar` as optional — when absent, skips `SidebarProvider`/`SidebarInset` and renders a plain flex-column layout instead, avoiding sidebar CSS offsets.

- Updated dependencies [56b14c3]
  - @igrp/framework-next-ui@0.1.0-beta.132

## 0.1.0-beta.132

### Patch Changes

- f8dc318: feat: add IGRPLayoutFull/Blank, deprecate IGRPLayout, stabilize useLayoutData
- f6a63d1: fix: move startup sync to after(), cap cache Maps to prevent memory leaks
- Updated dependencies [f8dc318]
- Updated dependencies [f8dc318]
  - @igrp/framework-next-types@0.1.0-beta.131
  - @igrp/framework-next-ui@0.1.0-beta.131

## 0.1.0-beta.131

### Patch Changes

- Updated dependencies [776aac2]
- Updated dependencies [f283926]
  - @igrp/framework-next-ui@0.1.0-beta.130
  - @igrp/framework-next-auth@0.1.0-beta.129
  - @igrp/framework-next-types@0.1.0-beta.130

## 0.1.0-beta.130

### Patch Changes

- fe2ed3d: - Update `@types/node` to v25.7.0 across all framework packages
  - Bump `typescript-eslint` and `vitest` to latest versions
- Updated dependencies [fe2ed3d]
  - @igrp/framework-next-auth@0.1.0-beta.128
  - @igrp/framework-next-types@0.1.0-beta.129
  - @igrp/framework-next-ui@0.1.0-beta.129

## 0.1.0-beta.129

### Patch Changes

- 66a4bc3: feat(breadcrumbs): controlled-first architecture with useSelectedLayoutSegments fallback

  IGRPTemplateBreadcrumbs now accepts `items?: BreadcrumbItem[]` for server-resolved labels (dynamic routes, user names, etc.) and `routeLabels?: Record<string, string>` as a shared config for static routes. When `items` is not provided, auto-derive mode uses `useSelectedLayoutSegments()` instead of `usePathname()` — route-context aware and handles parallel routes and route groups correctly.

  IGRPTemplateHeader gains `breadcrumbs` and `breadcrumbRouteLabels` props that forward to the breadcrumb component. IGRPLayout (framework-next) accepts and threads the same props through HeaderDataProvider to the header, enabling server layouts to inject pre-resolved items at any nesting level.

  `BreadcrumbItem` is now exported from `@igrp/framework-next-ui` for server component type annotations.

  Breaking: `customLabels` prop removed — migrate to `routeLabels` (full-href keys) and `formatLabel` (segment escape hatch).

- Updated dependencies [420c647]
- Updated dependencies [66a4bc3]
- Updated dependencies [4e9ecd5]
  - @igrp/framework-next-ui@0.1.0-beta.128
  - @igrp/framework-next-auth@0.1.0-beta.127
  - @igrp/framework-next-types@0.1.0-beta.128

## 0.1.0-beta.128

### Patch Changes

- fix(framework-next): replace React.cache with module-level object in api-config; remove React.cache wrappers from fetch hooks

  React.cache does not work across Server Action invocations — each call returns a fresh instance, so igrpSetAccessClientConfig and igrpGetAccessClientConfig were operating on different objects, causing "baseUrl is not configured" errors in server actions.

  api-config now uses a plain module-level mutable object. The fetch hooks (use-user, use-applications, use-menus) drop the outer cache() wrapper; unstable_cache inside each still handles persistent cross-request caching.

## 0.1.0-beta.125

### Patch Changes

- 939446a: fix(framework-next): throw clear error when baseUrl is not configured in igrpGetAccessClient
- Updated dependencies [939446a]
  - @igrp/framework-next-auth@0.1.0-beta.120
  - @igrp/framework-next-types@0.1.0-beta.120
  - @igrp/framework-next-ui@0.1.0-beta.123

## 0.1.0-beta.124

### Patch Changes

- chore(framework-next): update @igrp/platform-access-management-client-ts to 0.2.0-beta.5

## 0.1.0-beta.123

### Patch Changes

- chore(framework-next): update @igrp/platform-access-management-client-ts to 0.2.0-beta.2

## 0.1.0-beta.122

### Patch Changes

- ef2342d: Add per-request API client isolation via React.cache(), unstable_cache caching for menus/apps/user data, server actions subpath (@igrp/framework-next/actions), useLayoutData client hook (@igrp/framework-next/client), and Suspense-streamed IGRPLayout with ErrorBoundary fallbacks.
- Updated dependencies [ef2342d]
  - @igrp/framework-next-ui@0.1.0-beta.122

## 0.1.0-beta.121

### Patch Changes

- Add `@igrp/framework-next/app-error` and `@igrp/framework-next/logger` subpath exports.

  **`/app-error`** — `AppError`, `parsePublicDigest`, `getDisplayableErrorMessage`, and related types/constants for passing user-friendly messages through Next.js production sanitization of `error.message` via `error.digest`.

  **`/logger`** — minimal `logger` object (`error`, `warn`, `info`) with consistent `[Error]` / `[Warn]` / `[Info]` prefixes. Drop-in integration point for Sentry / OpenTelemetry without changing call sites.

- Updated dependencies
  - @igrp/framework-next-ui@0.1.0-beta.121

## 0.1.0-beta.120

### Patch Changes

- Updated dependencies [20a0850]
- Updated dependencies [2137c48]
  - @igrp/framework-next-auth@0.1.0-beta.119
  - @igrp/framework-next-types@0.1.0-beta.119
  - @igrp/framework-next-ui@0.1.0-beta.120

## 0.1.0-beta.119

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @igrp/framework-next-auth@0.1.0-beta.118
  - @igrp/framework-next-ui@0.1.0-beta.119
  - @igrp/framework-next-types@0.1.0-beta.118

## 0.1.0-beta.118

### Patch Changes

- Updated dependencies [5ec3586]
- Updated dependencies [724398a]
  - @igrp/framework-next-ui@0.1.0-beta.118
  - @igrp/framework-next-auth@1.0.0-beta.117
  - @igrp/framework-next-types@0.1.0-beta.117

## 0.1.0-beta.117

### Patch Changes

- Updated dependencies [f594936]
  - @igrp/framework-next-ui@0.1.0-beta.117

## 0.1.0-beta.116

### Patch Changes

- beta.116 — template migrator CLI, lock file relocation, and release tooling fixes.

  @igrp/template-migrator
  - New CLI package that automates IGRP template upgrades via `pnpm dlx @igrp/template-migrator@latest`.
  - Bundles all 6 demo-v1 migration guides (01–06) as a cumulative manifest with embedded payloads.
  - Commands: status, plan, apply (--yes / --to), list, rollback, check (CI gate).
  - Lock file moved from root `.igrpmigrations.lock.json` → `.igrpmigrations/lock.json`; backward-compat read of old path on first run.
  - Prebuild pack script cleans payload output on every run to prevent stale files.
  - tsup config: shims disabled (no \_\_dirname polyfill injection before shebang), banner removed (shebang lives in src/cli.ts line 1).

  @igrp/framework-next-template (templates/demo-v1)
  - `.igrpmigrations/lock.json` pre-seeded to mark all 6 migrations as applied.
  - `create-zip-template.ps1` updated to strip migration guides and payloads from the published zip — only `lock.json` is included so consumers start fully up-to-date.
  - `MIGRATING.md` added: end-user upgrade guide (status → plan → apply workflow).

- Updated dependencies
  - @igrp/framework-next-auth@0.1.0-beta.116
  - @igrp/framework-next-types@0.1.0-beta.116
  - @igrp/framework-next-ui@0.1.0-beta.116

## 0.1.0-beta.115

### Patch Changes

- Edge-safe auth refactor + App Router error-handling overhaul.

  @igrp/framework-next-auth
  - Split withIGRPAuth() into Edge-safe shell + lazy Node helpers; next-auth (main) and next/headers are no longer static imports. Fixes TypeError reading 'custom' from openid-client leaking into the Edge middleware bundle under Next.js 15.5.15.
  - interopDefault() helper normalizes CJS/ESM default-import mismatch against next-auth v4 (KeycloakProvider, NextAuth).
  - tsup is now the single producer of dist/; added ./oidc and ./providers subpath exports; trimmed root barrel to Edge-safe modules only.
  - Tolerates AUTH_PROVIDER=none by returning a stub instance (404 on auth routes) instead of crashing NextAuth with an empty providers array.

  @igrp/framework-next
  - New ./errors subpath with typed IgrpError hierarchy (IgrpConfigError, IgrpAuthConfigError, IgrpLayoutDataError) and isIgrpError structural guard — designed to survive production error.message redaction via stable error.name.
  - Access-management config validation moved from IGRPLayout into igrpBuildConfig so throws fire at root-segment render where global-error.tsx can catch them.
  - IGRPLayout and fetchLayoutData now throw typed errors instead of raw Error.

  @igrp/framework-next-ui
  - New IGRPSegmentError component for segment-level error.tsx boundaries — renders inside layout chrome, offers reset + go-home actions, accepts resolveCopy(error) for i18n.

  @igrp/framework-next-template (templates/demo-v1)
  - New isAuthBypass() helper unifies IGRP_PREVIEW_MODE=true and AUTH_PROVIDER=none; /login, /logout, /api/auth/\* are all 302'd to / when bypassed.
  - Full App Router error boundary coverage: global-error.tsx, root error.tsx, (auth)/error.tsx, rewritten (igrp)/error.tsx to use IGRPSegmentError.
  - New reportError() hook and error-messages.ts Portuguese copy keyed by IgrpError.code.
  - serverSession() no longer swallows typed errors; logout page hardened with .catch + fallback redirect + 3 s safety timeout.

  See templates/demo-v1/.igrpmigrations/05.MIGRATIONS-23042026.md and 06.MIGRATIONS-23042026.md for the full migration guides.

- Updated dependencies
  - @igrp/framework-next-types@0.1.0-beta.115
  - @igrp/framework-next-auth@0.1.0-beta.115
  - @igrp/framework-next-ui@0.1.0-beta.115

## 0.1.0-beta.114

### Patch Changes

- Edge-safe auth refactor + App Router error-handling overhaul.

  @igrp/framework-next-auth
  - Split withIGRPAuth() into Edge-safe shell + lazy Node helpers; next-auth (main) and next/headers are no longer static imports. Fixes TypeError reading 'custom' from openid-client leaking into the Edge middleware bundle under Next.js 15.5.15.
  - interopDefault() helper normalizes CJS/ESM default-import mismatch against next-auth v4 (KeycloakProvider, NextAuth).
  - tsup is now the single producer of dist/; added ./oidc and ./providers subpath exports; trimmed root barrel to Edge-safe modules only.
  - Tolerates AUTH_PROVIDER=none by returning a stub instance (404 on auth routes) instead of crashing NextAuth with an empty providers array.

  @igrp/framework-next
  - New ./errors subpath with typed IgrpError hierarchy (IgrpConfigError, IgrpAuthConfigError, IgrpLayoutDataError) and isIgrpError structural guard — designed to survive production error.message redaction via stable error.name.
  - Access-management config validation moved from IGRPLayout into igrpBuildConfig so throws fire at root-segment render where global-error.tsx can catch them.
  - IGRPLayout and fetchLayoutData now throw typed errors instead of raw Error.

  @igrp/framework-next-ui
  - New IGRPSegmentError component for segment-level error.tsx boundaries — renders inside layout chrome, offers reset + go-home actions, accepts resolveCopy(error) for i18n.

  @igrp/framework-next-template (templates/demo-v1)
  - New isAuthBypass() helper unifies IGRP_PREVIEW_MODE=true and AUTH_PROVIDER=none; /login, /logout, /api/auth/\* are all 302'd to / when bypassed.
  - Full App Router error boundary coverage: global-error.tsx, root error.tsx, (auth)/error.tsx, rewritten (igrp)/error.tsx to use IGRPSegmentError.
  - New reportError() hook and error-messages.ts Portuguese copy keyed by IgrpError.code.
  - serverSession() no longer swallows typed errors; logout page hardened with .catch + fallback redirect + 3 s safety timeout.

  See templates/demo-v1/.igrpmigrations/05.MIGRATIONS-23042026.md and 06.MIGRATIONS-23042026.md for the full migration guides.

- Updated dependencies
  - @igrp/framework-next-types@0.1.0-beta.114
  - @igrp/framework-next-auth@0.1.0-beta.114
  - @igrp/framework-next-ui@0.1.0-beta.114
