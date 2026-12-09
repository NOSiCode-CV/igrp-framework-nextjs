import type { IGRPBrandingTokenCatalogEntry } from '@igrp/framework-next-types';

/**
 * The Tokens a Brand may set, as the editor shows them (canvas «Acento por entidade»): the accent
 * in both themes, and the link in dark only. `igrpCheckEntityAccent(theme, name, value)` says
 * whether a value is accepted; `igrpBrandingToCss` emits nothing else.
 */
export const IGRP_BRANDING_CORE_TOKENS: IGRPBrandingTokenCatalogEntry[] = [
  { name: '--primary', group: 'brand' },
  { name: '--link', group: 'brand' },
];
