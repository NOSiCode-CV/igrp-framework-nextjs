// IMPORTANT: this barrel must NOT carry 'use client'. With it, the whole barrel is
// ONE client module: any server component importing anything from this package
// (framework-next's layouts, a template page) registered all of next-ui as its
// client reference, so every page of every app shipped every template component.
// The directive lives on each leaf module instead; a leaf without it is evaluated
// on the server when this barrel is imported there, so it must be server-safe.
// `src/__tests__/client-boundaries.test.ts` enforces both.
// IMPORTANT: keep exports explicit (no wildcards) and do not alias them.

// Auth components

export {
  IGRPAuthCarousel,
  type IGRPAuthCarouselProps,
  type IGRPCarousel,
} from './auths/carousel.js';

export {
  IGRPAuthForm,
  type IGRPAuthFormProps,
  type IGRPLoginTexts,
  type IGRPSiteLogo,
} from './auths/form.js';

// erros components

export { IGRPGlobalError, type IGRPGlobalErrorProps } from './errors/global.js';
export { IGRPSegmentError, type IGRPSegmentErrorProps } from './errors/segment.js';
export { IGRPErrorPage, type IGRPErrorPageProps } from './errors/error-page.js';
export { statusFromDigest } from './errors/status-from-digest.js';
export {
  IGRPLayoutErrorBoundary,
  useIGRPLayoutErrorReset,
} from './templates/layout-error-boundary.js';
export { useIGRPLayoutRetry } from './hooks/use-igrp-layout-retry.js';
export { IGRPHeaderSkeleton } from './templates/header-skeleton.js';
export { IGRPSidebarSkeleton } from './templates/sidebar-skeleton.js';
export { IGRPHeaderError } from './templates/header-error.js';
export { IGRPSidebarError } from './templates/sidebar-error.js';

// templates

export {
  IGRPTemplateAppSwitcher,
  type IGRPTemplateAppSwitcherProps,
} from './templates/app-switcher.js';

export {
  IGRPTemplateBreadcrumbs,
  type IGRPTemplateBreadcrumbsProps,
  type BreadcrumbItem,
} from './templates/breadcrumbs.js';

export {
  IGRPTemplateCommandSearch,
  IGRP_COMMAND_SEARCH_LABELS_PT_PT,
  type IGRPTemplateCommandSearchProps,
  type IGRPCommandItem,
  type IGRPCommandSearchLabels,
} from './templates/command-search.js';

export {
  IGRPTemplateHeader,
  type IGRPHeaderSlots,
  type IGRPTemplateHeaderProps,
} from './templates/header.js';

// Header parts. Flat names, not `IGRPHeader.Root`: a server component cannot
// dot into a client module (Next rejects property access on a client reference).
export {
  IGRPHeaderDataProvider,
  useIGRPHeaderData,
  IGRPHeaderRoot,
  IGRPHeaderStart,
  IGRPHeaderEnd,
  IGRPHeaderSidebarTrigger,
  IGRPHeaderLogo,
  IGRPHeaderTitle,
  IGRPHeaderBreadcrumbs,
  IGRPHeaderSearch,
  IGRPHeaderSettings,
  IGRPHeaderNotifications,
  IGRPHeaderModeSwitcher,
  IGRPHeaderUser,
  type IGRPHeaderContextValue,
  type IGRPHeaderDataProviderProps,
  type IGRPHeaderLabelProps,
  type IGRPHeaderUserProps,
} from './templates/header-parts.js';

export {
  igrpMenusToPaletteCommands,
  type IGRPPaletteCommand,
} from './templates/menus/palette-commands.js';

export { IGRPTemplateImage, type IGRPTemplateImageProps } from './templates/template-image.js';

export {
  IGRPTemplateSidebar,
  IGRPSidebarDataProvider,
  useIGRPSidebarData,
  IGRPSidebarRoot,
  IGRPSidebarAppSwitcher,
  IGRPSidebarMenus,
  IGRPSidebarUser,
  IGRPSidebarEntitySwitcher,
  type IGRPTemplateSidebarProps,
  type IGRPSidebarEntityProps,
  type IGRPSidebarDataProviderProps,
  type IGRPSidebarLabelProps,
} from './templates/sidebar.js';

export { igrpBuildEntityHref } from './lib/utils.js';

export { IGRPTemplateLoading, type IGRPTemplateLoadingProps } from './templates/loading.js';

export { IGRPTemplateMenus, type IGRPTemplateMenuArgs } from './templates/menus.js';

export {
  IGRP_MENU_LABELS_PT_PT,
  resolveMenuLabels,
  type IGRPMenuLabels,
} from './templates/menus.js';

export {
  IGRPTemplateModeSwitcher,
  IGRP_MODE_SWITCHER_LABELS_PT_PT,
  type IGRPTemplateModeSwitcherProps,
  type IGRPModeSwitcherLabels,
} from './templates/mode-switcher.js';

export {
  IGRPTemplateNavUser,
  IGRPNavUser,
  IGRPNavUserItem,
  type IGRPNavUserItemProps,
  IGRP_NAV_USER_LABELS_PT_PT,
  type IGRPTemplateNavUserProps,
  type IGRPNavUserLabels,
} from './templates/nav-user.js';

export { IGRPTemplateNotFound, type IGRPTemplateNotFoundProps } from './templates/not-found.js';

export {
  IGRPTemplateNotifications,
  IGRP_NOTIFICATIONS_LABELS_PT_PT,
  type IGRPTemplateNotificationsProps,
  type IGRPNotificationsLabels,
} from './templates/notifications.js';

export {
  IGRPSessionTimeout,
  IGRPManagedSessionTimeout,
  igrpReadDraft,
  igrpClearDraft,
  useIGRPSessionDraft,
  type IGRPGetDraft,
  type IGRPManagedSessionTimeoutProps,
  type IGRPSessionTimeoutProps,
} from './templates/session-timeout.js';

export {
  IGRPSessionWatcher,
  type IGRPCheckSession,
  type IGRPSessionWatcherProps,
} from './templates/session-watcher.js';

// i18n (chrome catalog)

export {
  IGRPChromeI18nProvider,
  useIGRPChromeI18n,
  igrpMergeChromeStrings,
  type IGRPChromeStringsOverrides,
} from './i18n/context.js';
export { igrpChromeStringsFor } from './i18n/catalogs.js';
export { IGRP_LOCALE_COOKIE } from './i18n/cookie.js';
export { igrpResolveErrorCopy, type IGRPErrorCopyResolver } from './i18n/error-copy.js';
export {
  IGRP_CHROME_STRINGS_PT,
  type IGRPChromeStrings,
  type IGRPChromeErrorCode,
  type IGRPErrorCopy,
} from './i18n/strings.js';
export { IGRP_CHROME_STRINGS_EN } from './i18n/strings.en.js';
export { IGRP_CHROME_STRINGS_FR } from './i18n/strings.fr.js';

// providers

export { IGRPThemeProvider } from './providers/theme.js';

export { IGRPNestedProviders, type IGRPNestedProvidersArgs } from './providers/nested.js';

export { IGRPRootProvidersFull, type IGRPRootProvidersFullProps } from './providers/root-full.js';

export { IGRPTemplateToaster, type IGRPTemplateToasterProps } from './providers/toaster.js';

export {
  IGRPCommandPaletteProvider,
  useIGRPCommandPalette,
  type IGRPCommandPaletteValue,
} from './providers/command-palette.js';

export {
  IGRPBreadcrumbsProvider,
  IGRPPageBreadcrumbs,
  useIGRPBreadcrumbs,
  type IGRPPageBreadcrumbsProps,
} from './providers/breadcrumbs.js';

export {
  IGRPRootProvidersBlank,
  type IGRPRootProvidersBlankProps,
} from './providers/root-blank.js';

/**
 * @deprecated Use {@link IGRPRootProvidersFull}. A `//` comment gave editors
 * nothing to strike through, so the deprecation was invisible at the call site.
 */
export { IGRPRootProviders, type IGRPRootProvidersArgs } from './providers/root.js';

export { IGRPSessionProvider } from './providers/session.js';

// permissions
export { IGRPSectionPermissions } from './permissions/section-permissions.js';
export { usePermissions } from './permissions/use-permissions.js';
export { IGRPForbidden, type IGRPForbiddenProps } from './permissions/forbidden.js';
export {
  IGRPAuthorization,
  igrpIsAllowedBy,
  type IGRPAuthorizationProps,
} from './permissions/authorization.js';
export { IGRPGuardPage, type IGRPGuardPageProps } from './permissions/guard-page.js';

export {
  IGRP_BRANDING_CORE_TOKENS,
  igrpBrandingToCss,
  igrpParseBranding,
  igrpCheckEntityAccent,
  BRANDING_MAX_BYTES,
  isSafeCssValue,
  isSafeLogoUrl,
  isTokenName,
} from './branding/index.js';
export { IGRPBrandingStyle } from './branding/style.js';
export { IGRPBrandingProvider, useIGRPBranding } from './branding/provider.js';

export {
  IGRPAuthFormRoot,
  IGRPAuthFormBody,
  IGRPAuthFormLogo,
  IGRPAuthFormHeading,
  IGRPAuthFormError,
  IGRPAuthFormSignInButton,
  IGRPAuthFormFooter,
  type IGRPAuthFormRootProps,
  type IGRPAuthFormBodyProps,
  type IGRPAuthFormLogoProps,
  type IGRPAuthFormHeadingProps,
  type IGRPAuthFormSignInButtonProps,
  type IGRPAuthFormFooterProps,
} from './auths/form.js';
export { type IGRPTemplateNotification } from './templates/notifications.js';
