import { describe, expect, it } from 'vitest';

import { IGRP_BRANDING_CORE_TOKENS, isTokenName } from '../index.js';

describe('IGRP_BRANDING_CORE_TOKENS', () => {
  it('lists only the entity accent tokens, once each, all well formed (record 67)', () => {
    const names = IGRP_BRANDING_CORE_TOKENS.map((t) => t.name);
    expect(names).toEqual(['--primary', '--link']);
    expect(names.every(isTokenName)).toBe(true);
  });

  it('does not offer --radius, --ring or any surface: those never follow the brand', () => {
    const names = IGRP_BRANDING_CORE_TOKENS.map((t) => t.name);
    for (const name of ['--radius', '--ring', '--focus-ring', '--active-bar', '--background']) {
      expect(names).not.toContain(name);
    }
  });
});
