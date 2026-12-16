/**
 * WCAG contrast helpers. No directive and no React: server code (a schema, a route handler)
 * imports them from the root barrel and gets the real functions, not a client reference.
 */

/** WCAG level of a contrast ratio: "pass" ≥ 4.5, "warn" 3–4.5 (large text, icons), "fail" < 3. */
type IGRPContrastLevel = "pass" | "warn" | "fail"

/** sRGB relative luminance of a `#rrggbb` colour (WCAG 2.x). */
function relativeLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/** WCAG contrast ratio (1–21) between two `#rrggbb` colours, in either order. */
function igrpContrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

function igrpContrastLevel(ratio: number): IGRPContrastLevel {
  return ratio >= 4.5 ? "pass" : ratio >= 3 ? "warn" : "fail"
}

export { igrpContrastRatio, igrpContrastLevel, type IGRPContrastLevel }
