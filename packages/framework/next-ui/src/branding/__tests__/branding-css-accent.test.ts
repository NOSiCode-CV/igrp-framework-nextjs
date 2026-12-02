import { describe, expect, it } from 'vitest';

import { IGRP_BRANDING_CORE_TOKENS, igrpBrandingToCss, igrpParseBranding } from '../index.js';

const parse = (tokens: Record<string, Record<string, string>>) =>
  igrpParseBranding(JSON.stringify({ version: 1, tokens, logos: {} })).branding;

// Record 67 (T1): an entity sets only its accent. The rest of a stored Brand stays stored but is not emitted.
describe('igrpBrandingToCss · entity accent only', () => {
  it('emits --primary (light) and --primary + --link (dark), and nothing else', () => {
    const branding = parse({
      light: {
        '--primary': '#0B5563',
        '--link': '#0B5563',
        '--background': '#ffffff',
        '--ring': '#000000',
      },
      dark: {
        '--primary': '#3730A3',
        '--link': '#A5B4FC',
        '--sidebar': '#000000',
        '--chart-1': '#ff0000',
      },
    });
    expect(igrpBrandingToCss(branding)).toBe(
      'html:root:not(.dark){--primary:#0B5563;}html:root.dark{--link:#A5B4FC;--primary:#3730A3;}',
    );
  });

  it('drops an accent that fails the 4.5:1 check or cannot be measured', () => {
    const branding = parse({
      light: { '--primary': '#5AA9E6' },
      dark: { '--primary': 'navy', '--link': '#023E8A' },
    });
    expect(igrpBrandingToCss(branding)).toBe('');
  });

  it('never rewrites the parsed Brand: the stored tokens are all still there', () => {
    const branding = parse({ light: { '--primary': '#5AA9E6', '--background': '#ffffff' } });
    igrpBrandingToCss(branding);
    expect(branding?.tokens.light).toEqual({ '--primary': '#5AA9E6', '--background': '#ffffff' });
  });

  it('the editor catalog offers only the accent tokens', () => {
    expect(IGRP_BRANDING_CORE_TOKENS.map((t) => t.name)).toEqual(['--primary', '--link']);
  });
});
