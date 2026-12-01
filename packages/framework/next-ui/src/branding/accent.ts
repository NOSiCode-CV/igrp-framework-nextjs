import { detectFormat, formatToHex } from '@igrp/igrp-framework-react-design-system';

/**
 * The only Tokens an entity may set (canvas «Acento por entidade»): the accent in both themes,
 * and in dark also the link. Focus ring, active bar, dark selection, states and neutrals stay fixed.
 */
const ENTITY_ACCENT_TOKENS = {
  light: ['--primary'],
  dark: ['--primary', '--link'],
} as const;

const WHITE = '#ffffff';
/** Papel, the light page background. */
const PAPER = '#f7f9fc';
/** The dark card. */
const DARK_CARD = '#0c2240';
const MIN_CONTRAST = 4.5;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/**
 * Whether an entity may set `name` to `value` in `theme`. The accent carries white text at 4.5:1
 * (the primary button, both themes) and reads at 4.5:1 on Papel (light links); the dark link reads
 * at 4.5:1 on the dark card. A colour that cannot be measured (a keyword, `color-mix()`) is refused.
 */
export function igrpCheckEntityAccent(
  theme: 'light' | 'dark',
  name: string,
  value: string,
): boolean {
  if (!(ENTITY_ACCENT_TOKENS[theme] as readonly string[]).includes(name)) return false;
  const format = detectFormat(value);
  const hex = format ? formatToHex(value, format) : null;
  if (!hex) return false;
  if (name === '--link') return contrast(hex, DARK_CARD) >= MIN_CONTRAST;
  return (
    contrast(hex, WHITE) >= MIN_CONTRAST &&
    (theme === 'dark' || contrast(hex, PAPER) >= MIN_CONTRAST)
  );
}
