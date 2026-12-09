import { describe, expect, it } from 'vitest';

import { igrpCheckEntityAccent } from '../index.js';

// Canvas «Acento por entidade»: an entity changes --primary (light) and --primary + --link (dark), nothing else.
describe('igrpCheckEntityAccent', () => {
  it.each([
    ['Atlântico', '#023E8A'],
    ['Petróleo', '#0B5563'],
    ['Índigo', '#3730A3'],
    ['Vinho', '#7A2048'],
  ])('accepts the %s accent in both themes', (_name, accent) => {
    expect(igrpCheckEntityAccent('light', '--primary', accent)).toBe(true);
    expect(igrpCheckEntityAccent('dark', '--primary', accent)).toBe(true);
  });

  it.each(['#E8EDF7', '#7FD1DB', '#A5B4FC', '#F0A3C6'])(
    'accepts the dark link %s on the dark card',
    (link) => {
      expect(igrpCheckEntityAccent('dark', '--link', link)).toBe(true);
    },
  );

  it('refuses an accent too light for white text (2,54:1)', () => {
    expect(igrpCheckEntityAccent('light', '--primary', '#5AA9E6')).toBe(false);
  });

  it('refuses a dark link below 4.5:1 on #0C2240', () => {
    expect(igrpCheckEntityAccent('dark', '--link', '#023E8A')).toBe(false);
  });

  it('refuses every other token, and --link in light', () => {
    expect(igrpCheckEntityAccent('light', '--link', '#023E8A')).toBe(false);
    expect(igrpCheckEntityAccent('light', '--accent', '#023E8A')).toBe(false);
    expect(igrpCheckEntityAccent('dark', '--focus-ring', '#E8EDF7')).toBe(false);
  });

  it('reads oklch and rgb, and refuses a colour it cannot measure', () => {
    expect(igrpCheckEntityAccent('light', '--primary', 'oklch(0.3654 0.1394 259.23)')).toBe(true);
    expect(igrpCheckEntityAccent('light', '--primary', 'rgb(2 62 138)')).toBe(true);
    expect(igrpCheckEntityAccent('light', '--primary', 'color-mix(in oklch, red 40%, white)')).toBe(
      false,
    );
    expect(igrpCheckEntityAccent('light', '--primary', 'navy')).toBe(false);
  });
});
