import { describe, expect, it } from 'vitest';

import { igrpBrandingToCss, igrpParseBranding } from '../index.js';

describe('igrpBrandingToCss', () => {
  it('returns an empty string for no Brand', () => {
    expect(igrpBrandingToCss(null)).toBe('');
  });

  it('emits html:root:not(.dark) for light and html:root.dark for dark', () => {
    const { branding } = igrpParseBranding(
      JSON.stringify({
        version: 1,
        tokens: {
          light: { '--primary': 'oklch(0.45 0.18 250)' },
          dark: { '--primary': 'oklch(0.45 0.18 250)', '--link': '#A5B4FC' },
        },
        logos: {},
      }),
    );
    expect(igrpBrandingToCss(branding)).toBe(
      'html:root:not(.dark){--primary:oklch(0.45 0.18 250);}html:root.dark{--link:#A5B4FC;--primary:oklch(0.45 0.18 250);}',
    );
  });

  it('is deterministic: the same Brand in another key order yields the same bytes', () => {
    const a = igrpParseBranding(
      JSON.stringify({
        version: 1,
        tokens: { dark: { '--primary': '#023E8A', '--link': '#E8EDF7' } },
        logos: {},
      }),
    ).branding;
    const b = igrpParseBranding(
      JSON.stringify({
        version: 1,
        tokens: { dark: { '--link': '#E8EDF7', '--primary': '#023E8A' } },
        logos: {},
      }),
    ).branding;
    expect(igrpBrandingToCss(a)).toBe(igrpBrandingToCss(b));
    expect(igrpBrandingToCss(a)).toBe('html:root.dark{--link:#E8EDF7;--primary:#023E8A;}');
  });

  it('emits nothing for empty token maps', () => {
    const { branding } = igrpParseBranding(JSON.stringify({ version: 1, tokens: {}, logos: {} }));
    expect(igrpBrandingToCss(branding)).toBe('');
  });

  it('keeps a light-only token out of dark mode (a missing dark key keeps the Default)', () => {
    const { branding } = igrpParseBranding(
      JSON.stringify({ version: 1, tokens: { light: { '--primary': '#7A2048' } }, logos: {} }),
    );
    const css = igrpBrandingToCss(branding);
    expect(css).toBe('html:root:not(.dark){--primary:#7A2048;}');
    expect(css).not.toMatch(/(^|})html:root\{/);
  });
});
