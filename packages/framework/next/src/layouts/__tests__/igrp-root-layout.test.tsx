import { beforeEach, describe, expect, it, vi } from 'vitest';

const resolveRequestBranding = vi.fn();
vi.mock('../../branding/request.js', () => ({
  igrpResolveRequestBranding: resolveRequestBranding,
}));
vi.mock('../../lib/sync-plan.js', () => ({
  planAccessManagementSync: () => null,
  APP_CODE_PATTERN: /^[A-Z0-9][A-Z0-9_]{0,62}[A-Z0-9]$/,
}));
vi.mock('next/server', () => ({ after: () => {} }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('@igrp/framework-next-ui', () => ({
  IGRPNestedProviders: (p: unknown) => ({ __marker: 'providers', p }),
  IGRPBrandingStyle: (p: unknown) => ({ __marker: 'style', p }),
  IGRPManagedSessionTimeout: (p: unknown) => ({ __marker: 'timeout', p }),
  // Read at import time by the i18n strings module the layout pulls in.
  IGRP_CHROME_STRINGS_PT: {},
  IGRP_CHROME_STRINGS_EN: {},
  IGRP_CHROME_STRINGS_FR: {},
}));

import {
  IGRPBrandingStyle,
  IGRPManagedSessionTimeout,
  IGRPNestedProviders,
} from '@igrp/framework-next-ui';

const { IGRPRootLayout, IGRPRootLayoutProviders } = await import('../igrp-root-layout.js');

const config = (overrides: Record<string, unknown> = {}) =>
  ({
    font: '',
    layout: { session: null, activeThemeValue: 'blue', isScaled: false },
    sessionArgs: {},
    syncAccess: false,
    previewMode: false,
    appInformation: { name: 'app' },
    apiManagementConfig: { baseUrl: 'https://am.example' },
    appCode: 'APP',
    ...overrides,
  }) as never;

// The layout returns React elements: match a rendered component by its `type`.

function find(node: any, component: unknown): any {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = find(child, component);
      if (hit) return hit;
    }
    return null;
  }
  if (node.type === component) return node;
  return find(node.props?.children, component);
}

beforeEach(() => {
  resolveRequestBranding.mockReset().mockResolvedValue(null);
});

describe('IGRPRootLayout organization branding', () => {
  it('does not read the Brand when the flag is omitted', async () => {
    await IGRPRootLayout({ children: null, config: config() });
    expect(resolveRequestBranding).toHaveBeenCalledTimes(1);
    expect(resolveRequestBranding.mock.calls[0]?.[0].branding).toBeUndefined();
  });

  it('calls the resolver once with the config when the flag is on', async () => {
    const cfg = config({ branding: { enabled: true } });
    await IGRPRootLayout({ children: null, config: cfg });
    expect(resolveRequestBranding).toHaveBeenCalledWith(cfg);
  });

  it('passes the resolved Brand to the style element and the providers', async () => {
    const brand = { version: 1, tokens: {}, logos: {} };
    resolveRequestBranding.mockResolvedValue(brand);
    const tree = await IGRPRootLayout({
      children: null,
      config: config({ branding: { enabled: true } }),
    });
    expect(find(tree, IGRPBrandingStyle)?.props.branding).toBe(brand);
    expect(find(tree, IGRPNestedProviders)?.props.branding).toBe(brand);
  });

  it('renders providers with null when the resolver returns null', async () => {
    const tree = await IGRPRootLayout({ children: null, config: config() });
    expect(find(tree, IGRPNestedProviders)?.props.branding ?? null).toBeNull();
  });

  it('forwards the CSP nonce to the providers', async () => {
    const tree = await IGRPRootLayout({ children: null, config: config(), nonce: 'abc' });
    expect(find(tree, IGRPNestedProviders)?.props.nonce).toBe('abc');
  });

  it('no longer emits a preset theme class on the body', async () => {
    const tree = await IGRPRootLayout({ children: null, config: config() });
    const body = JSON.stringify(tree);
    expect(body).not.toContain('theme-blue');
  });

  it('forwards themeProps and appends bodyClassName', async () => {
    const themeProps = { defaultTheme: 'dark' };
    const tree = await IGRPRootLayout({
      children: null,
      config: config(),
      themeProps,
      bodyClassName: 'extra',
    });
    expect(find(tree, IGRPNestedProviders)?.props.themeProps).toBe(themeProps);
    expect(tree.props.children.props.className).toContain('antialiased extra');
  });

  it('IGRPRootLayoutProviders renders the provider stack without <html>/<body>', async () => {
    const tree: any = await IGRPRootLayoutProviders({ children: 'kid', config: config() });
    expect(tree.type).not.toBe('html');
    expect(find(tree, IGRPNestedProviders)?.props.children).toBe('kid');
  });
});

describe('IGRPRootLayout session timeout', () => {
  it('mounts nothing by default', async () => {
    const tree = await IGRPRootLayout({ children: 'kid', config: config() });
    expect(find(tree, IGRPManagedSessionTimeout)).toBeNull();
  });

  it('mounts the managed timeout inside the providers with config.sessionTimeout', async () => {
    const sessionTimeout = { idleMinutes: 15, warnSeconds: 60 };
    const tree = await IGRPRootLayout({ children: 'kid', config: config({ sessionTimeout }) });
    const providers = find(tree, IGRPNestedProviders);
    expect(find(providers.props.children, IGRPManagedSessionTimeout)?.props).toEqual(
      sessionTimeout,
    );
  });

  it('never mounts it in preview mode', async () => {
    const tree = await IGRPRootLayout({
      children: 'kid',
      config: config({ previewMode: true, sessionTimeout: { idleMinutes: 15 } }),
    });
    expect(find(tree, IGRPManagedSessionTimeout)).toBeNull();
  });
});
