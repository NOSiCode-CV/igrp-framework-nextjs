// IMPORTANT: this is the SERVER entry of @igrp/framework-next. Do NOT add a
// `'use client'` directive here — it re-exports React Server Components
// (IGRPRootLayout), `server-only` modules, and server-side helpers; marking it
// client would pull server-only code into client bundles and break the build.
// IMPORTANT: keep explicit named re-exports (no wildcard `export *`, no
// aliasing) so the emitted unbundled exports match the source 1:1.

export { IGRPGlobalLoading } from './components/global-loading.js';

export { IGRPLayoutFull, type IGRPLayoutFullArgs } from './layouts/igrp-layout-full.js';
export { IGRPLayoutBlank, type IGRPLayoutBlankArgs } from './layouts/igrp-layout-blank.js';
export {
  IGRPLayoutHeader,
  IGRPLayoutSidebar,
  type IGRPLayoutHeaderArgs,
  type IGRPLayoutSidebarArgs,
} from './layouts/igrp-layout-chrome.js';
// @deprecated Use IGRPLayoutFull instead.

export {
  IGRPRootLayout,
  IGRPRootLayoutProviders,
  type IGRPRootLayoutArgs,
  type IGRPRootLayoutProvidersArgs,
} from './layouts/igrp-root-layout.js';

export {
  igrpBuildConfig,
  type IGRPFrameworkConfigArgs,
  type IGRPSessionTimeoutConfig,
} from './lib/build.js';

// Resolves `layoutData` (with a framework error when missing) for consumers that
// read the layout data source themselves (e.g. a template's header search).
export { igrpResolveLayoutDataSource } from './lib/layout-data-source.js';

// The app menus from the sidebar's own source (layoutData.getMenus, preview
// data, or Access Management), cached per request.
export { igrpGetLayoutMenus } from './lib/layout-menus.js';

export { igrpGetAccessClient } from './lib/api-client.js';

export {
  type IGRPClientRuntimeConfig,
  igrpGetAccessClientConfig,
  igrpResetAccessClientConfig,
  igrpSetAccessClientConfig,
  igrpWithAccessClientConfig,
  igrpResolveDefaultTimeout,
} from './lib/api-config.js';

export {
  isIgrpAuthBypass,
  igrpAssertAuthBypassAllowed,
  igrpEnsureAccessClientConfig,
  igrpGetClaims,
  igrpAuthorize,
  igrpAssertAuthorize,
} from './lib/permissions.js';

export { igrpBuildQueryString } from './lib/build-query-string.js';

export { igrpDeleteAuthCookies } from './lib/delete-auth-cookies.js';

// Typed errors — also importable via `@igrp/framework-next/errors` for
// consumers who want to isolate error imports from the server entry.
export {
  IgrpError,
  IgrpConfigError,
  IgrpAuthConfigError,
  IgrpLayoutDataError,
  isIgrpError,
  type IgrpErrorCode,
  type IgrpErrorContext,
  type IgrpErrorShape,
} from './errors.js';

// Organization branding
export { igrpGetBranding, igrpInvalidateBranding } from './branding/get-branding.js';
export { igrpBrandingMetadata } from './branding/metadata.js';
export { igrpResolveRequestBranding, BRAND_FRESHNESS_COOKIE } from './branding/request.js';
export { resolveBrandingToken } from './branding/token.js';
