import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { describe, expect, it } from "vitest"

import { badgeVariants } from "../components/primitives/badge.js"
import { buttonVariants } from "../components/primitives/button.js"
import { IGRPColors } from "./colors.js"

/**
 * WCAG 2.1 AA contrast gate over `tokens.css`.
 *
 * The palette is authored in OKLCH, so a token edit that looks harmless can drop a
 * pair below the threshold with nothing to catch it. This converts each token to
 * sRGB, computes the real contrast ratio, and fails the build on a regression.
 *
 * Thresholds: 4.5:1 for body text (1.4.3), 3:1 for UI component boundaries and
 * focus indicators (1.4.11).
 */

// Vitest runs with the package root as cwd; import.meta.url is rewritten under jsdom.
const TOKENS_CSS = resolve(process.cwd(), "src/tokens.css")

type Rgb = readonly [number, number, number]
/** A colour that may still need compositing over a surface before it can be judged. */
type Token = { rgb: Rgb; alpha: number }

const AA_TEXT = 4.5
const AA_NON_TEXT = 3

/** OKLCH → linear sRGB (Björn Ottosson's matrices), clamped to gamut. */
function oklchToRgb(l: number, c: number, hDeg: number): Rgb {
  const h = (hDeg * Math.PI) / 180
  const a = c * Math.cos(h)
  const b = c * Math.sin(h)

  const lCube = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const mCube = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const sCube = (l - 0.0894841775 * a - 1.291485548 * b) ** 3

  return [
    4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube,
    -1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube,
    -0.0041960863 * lCube - 0.7034186147 * mCube + 1.707614701 * sCube,
  ].map((v) => Math.min(1, Math.max(0, v))) as unknown as Rgb
}

const luminance = ([r, g, b]: Rgb) => 0.2126 * r + 0.7152 * g + 0.0722 * b

function contrast(fg: Rgb, bg: Rgb) {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/** Composite a partially transparent colour over an opaque surface. */
const flatten = (token: Token, surface: Rgb): Rgb =>
  token.rgb.map((v, i) => v * token.alpha + (surface[i] ?? 0) * (1 - token.alpha)) as unknown as Rgb

const OKLCH = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+)%)?\s*\)/

/** Parse one `:root {}` / `.dark {}` block into resolvable tokens. */
function parseBlock(css: string, selector: string): Record<string, Token> {
  const start = css.indexOf(selector)
  if (start === -1) throw new Error(`${selector} not found in tokens.css`)
  const body = css.slice(start, css.indexOf("}", start))

  const out: Record<string, Token> = {}
  const aliases: [string, string][] = []
  for (const [, name, value] of body.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) {
    if (name === undefined || value === undefined) continue
    const alias = /^var\(--([a-z0-9-]+)\)$/.exec(value.trim())?.[1]
    if (alias) aliases.push([name, alias])
    const m = OKLCH.exec(value)
    if (!m) continue // color-mix() indirections are not gated here
    out[name] = {
      rgb: oklchToRgb(Number(m[1]), Number(m[2]), Number(m[3])),
      alpha: m[4] === undefined ? 1 : Number(m[4]) / 100,
    }
  }
  // A plain alias (`--ring: var(--focus-ring)`) is judged as the token it points at.
  for (const [name, target] of aliases) if (out[target]) out[name] = out[target]
  return out
}

const css = readFileSync(TOKENS_CSS, "utf8")
const MODES = {
  light: parseBlock(css, ":root {"),
  dark: parseBlock(css, ".dark {"),
} as const

const WHITE: Rgb = [1, 1, 1]

/** Linear sRGB → 8-bit hex channels, to compare an OKLCH token with the hex DESIGN.md documents. */
const toHexChannels = (rgb: Rgb) =>
  rgb.map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)))
const hexChannels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

/**
 * DS v4 (Atlântico) values from DESIGN.md, the reference the OKLCH in tokens.css must equal.
 * Céu (#BCD3F5) appears only as --chart-peak in dark, a chart-ramp step, never an interface token.
 */
const DESIGN_HEX = {
  light: {
    background: "#F7F9FC",
    card: "#FFFFFF",
    popover: "#FFFFFF",
    foreground: "#0F2236",
    "card-foreground": "#0F2236",
    "muted-foreground": "#4B5D72",
    muted: "#EEF3F8",
    "muted-active": "#CBD4DE",
    accent: "#E8EDF7",
    border: "#DCE4EE",
    input: "#7E8FA4",
    primary: "#023E8A",
    "primary-foreground": "#FFFFFF",
    destructive: "#B42318",
    success: "#067647",
    warning: "#9A4A06",
    info: "#0063A0",
    "focus-ring": "#023E8A",
    "active-bar": "#023E8A",
    "control-checked": "#023E8A",
    "control-checked-border": "#023E8A",
    "primary-hover": "#01306C",
    "primary-active": "#012456",
    "chart-single": "#5F86C6",
    "chart-peak": "#023E8A",
    "destructive-solid": "#B42318",
    "destructive-solid-hover": "#961D14",
    link: "#023E8A",
    sidebar: "#FFFFFF",
    "chart-1": "#145EC1",
    "chart-2": "#DC631E",
    "chart-3": "#04896A",
    "chart-4": "#871082",
    "chart-5": "#A18308",
    tooltip: "#0F2236",
    "tooltip-foreground": "#EEF3F8",
  },
  dark: {
    background: "#040F20",
    card: "#0C2240",
    popover: "#0C2240",
    foreground: "#E8EDF7",
    "card-foreground": "#E8EDF7",
    "muted-foreground": "#A3B1C2",
    muted: "#13315C",
    "muted-active": "#2E4B77",
    accent: "#1D3E85",
    border: "#2A4A78",
    input: "#6F8DB8",
    primary: "#023E8A",
    "primary-foreground": "#FFFFFF",
    destructive: "#FF9787",
    success: "#4ACB8A",
    warning: "#FDB022",
    info: "#7CC4F0",
    "focus-ring": "#E8EDF7",
    "active-bar": "#E8EDF7",
    "control-checked": "#023E8A",
    "control-checked-border": "#5F86C6",
    "primary-hover": "#0B4FB0",
    "primary-active": "#01306C",
    "chart-single": "#5F86C6",
    "chart-peak": "#BCD3F5",
    "destructive-solid": "#B42318",
    "destructive-solid-hover": "#961D14",
    link: "#E8EDF7",
    sidebar: "#081A33",
    "chart-1": "#438AF1",
    "chart-2": "#CF5604",
    "chart-3": "#11AE89",
    "chart-4": "#AE3EA8",
    "chart-5": "#AF8F15",
    tooltip: "#0F2236",
    "tooltip-foreground": "#EEF3F8",
  },
} as const

/** Raw declaration text of one token in a block, for values that are not colours (shadows). */
const rawValue = (selector: string, name: string) => {
  const start = css.indexOf(selector)
  const body = css.slice(start, css.indexOf("}", start))
  return new RegExp(`--${name}:\\s*([^;]+);`).exec(body)?.[1]?.trim()
}

/** Semantic colours that ship an outline / solid / soft trio. */
const SEMANTIC = ["destructive", "success", "warning", "info", "indigo"] as const

/** Opaque surfaces a component can sit on. */
const SURFACES = ["background", "card", "sidebar"] as const

/** The tint strength `IGRPColors.soft[color].bg` actually applies, e.g. `bg-warning/5` → 0.05. */
function softTint(color: (typeof SEMANTIC)[number]): number | null {
  const bg = IGRPColors.soft[color]?.bg
  const m = bg?.match(/^bg-[a-z-]+\/(\d+)$/)
  return m ? Number(m[1]) / 100 : null
}

describe.each(["light", "dark"] as const)("tokens.css — %s", (mode) => {
  const T = MODES[mode]
  // Missing tokens fail loudly here instead of surfacing as `undefined` deep in a ratio calculation.
  const tok = (name: string): Token => {
    const token = T[name]
    if (!token) throw new Error(`--${name} missing in ${mode}`)
    return token
  }
  const surface = (name: string): Rgb => {
    const token = T[name]
    if (!token) throw new Error(`--${name} missing in ${mode}`)
    // A translucent surface token (e.g. dark --border) is judged over the page.
    return token.alpha === 1 ? token.rgb : flatten(token, tok("background").rgb)
  }

  const expectRatio = (fg: Rgb, bg: Rgb, min: number, label: string) => {
    const ratio = contrast(fg, bg)
    expect(ratio, `${label} is ${ratio.toFixed(2)}:1, needs ${min}:1`).toBeGreaterThanOrEqual(min)
  }

  describe("body text (1.4.3 — 4.5:1)", () => {
    it.each([
      ["foreground", "background"],
      ["card-foreground", "card"],
      ["popover-foreground", "popover"],
      ["muted-foreground", "background"],
      ["muted-foreground", "muted"],
      ["muted-foreground", "card"],
      ["primary-foreground", "primary"],
      ["secondary-foreground", "secondary"],
      ["accent-foreground", "accent"],
      ["highlight-foreground", "highlight"],
      ["sidebar-foreground", "sidebar"],
      ["sidebar-primary-foreground", "sidebar-primary"],
      ["sidebar-accent-foreground", "sidebar-accent"],
      ["tooltip-foreground", "tooltip"],
    ])("--%s on --%s", (fg, bg) => {
      expectRatio(tok(fg).rgb, surface(bg), AA_TEXT, `--${fg} on --${bg}`)
    })
  })

  describe.each(SEMANTIC)("%s", (color) => {
    it(`solid: --${color}-foreground on --${color}`, () => {
      // The destructive fill is --destructive-solid; dark --destructive is text-only (ticket 03).
      const fill = color === "destructive" ? "destructive-solid" : color
      expectRatio(tok(`${color}-foreground`).rgb, tok(fill).rgb, AA_TEXT, `solid ${color}`)
    })

    it.each(SURFACES)(`outline: text-${color} on --%s`, (bg) => {
      expectRatio(tok(color).rgb, surface(bg), AA_TEXT, `text-${color} on --${bg}`)
    })

    it.each(SURFACES)(`soft: text-${color} on its own tint over --%s`, (bg) => {
      const tint = softTint(color)
      expect(tint, `IGRPColors.soft.${color}.bg must be a bg-<color>/<alpha> class`).not.toBeNull()
      const tinted = flatten({ rgb: tok(color).rgb, alpha: tint as number }, surface(bg))
      expectRatio(tok(color).rgb, tinted, AA_TEXT, `soft ${color} over --${bg}`)
    })

    it(`is distinguishable as a graphic on --background (${AA_NON_TEXT}:1)`, () => {
      expectRatio(tok(color).rgb, surface("background"), AA_NON_TEXT, `${color} swatch`)
    })
  })

  // `--border` and `--sidebar-border` are deliberately NOT gated here. 1.4.11
  // covers the visual information needed to identify a control, and every
  // control draws its boundary with `--input` (input, select, checkbox, radio,
  // textarea, toggle, OTP, SidebarInput) or `--ring` (focus). `--border` is
  // decorative — separators, card edges, table rules, the base `* { border-color }`
  // — and gating it at 3:1 turned every divider into a heavy dark line
  // (restored to 0.929 on 2026-09-24). The outline Button uses `border-border`,
  // which is fine: its text label identifies it, so the edge is not required.
  // A control whose edge IS its only cue (no label, no fill) must use
  // `border-input` — don't darken the token instead.
  describe("UI boundaries and focus indicators (1.4.11 — 3:1)", () => {
    it.each([
      ["input", "background"],
      ["input", "card"],
      ["ring", "background"],
      ["ring", "card"],
      ["sidebar-ring", "sidebar"],
      ["focus-ring", "background"],
      ["focus-ring", "card"],
      ["active-bar", "accent"],
      // The checked control's edge is what sets it apart: in dark the Atlântico fill is 1.56:1 on the card.
      ["control-checked-border", "card"],
      ["chart-single", "card"],
      ["chart-peak", "card"],
    ])("--%s against --%s", (token, bg) => {
      const against = surface(bg)
      const resolved = tok(token).alpha === 1 ? tok(token).rgb : flatten(tok(token), against)
      expectRatio(resolved, against, AA_NON_TEXT, `--${token} on --${bg}`)
    })
  })

  describe("DS v4 named tokens", () => {
    it("--ring and --sidebar-ring are aliases of --focus-ring", () => {
      const selector = mode === "light" ? ":root {" : ".dark {"
      expect(rawValue(selector, "ring")).toBe("var(--focus-ring)")
      expect(rawValue(selector, "sidebar-ring")).toBe("var(--focus-ring)")
    })

    it.each(["background", "card", "accent"])("--link on --%s (4.5:1)", (bg) => {
      expectRatio(tok("link").rgb, surface(bg), AA_TEXT, `--link on --${bg}`)
    })

    it.each(["primary", "destructive-solid"])("white text on --%s (4.5:1)", (bg) => {
      expectRatio(WHITE, surface(bg), AA_TEXT, `white on --${bg}`)
    })

    it.each(Object.entries(DESIGN_HEX[mode]))("--%s equals DESIGN.md %s", (name, hex) => {
      const got = toHexChannels(tok(name).rgb)
      hexChannels(hex).forEach((want, i) =>
        expect(Math.abs((got[i] ?? 0) - want), `--${name} channel ${i}`).toBeLessThanOrEqual(1)
      )
    })

    it("Céu (#BCD3F5) is not an interface token", () => {
      const ceu = hexChannels("#BCD3F5")
      const matches = Object.entries(T).filter(
        ([name, t]) =>
          !name.startsWith("seq-") &&
          name !== "chart-peak" &&
          toHexChannels(t.rgb).every((v, i) => Math.abs(v - (ceu[i] ?? 0)) <= 1)
      )
      expect(matches.map(([name]) => name)).toEqual([])
    })

    it.each(["shadow-raised", "shadow-overlay"])(
      mode === "light" ? "--%s is a neutral shadow" : "--%s is a 1px ring",
      (name) => {
        const value = rawValue(mode === "light" ? ":root {" : ".dark {", name)
        expect(value).toBeDefined()
        if (mode === "dark") expect(value).toMatch(/^0 0 0 1px rgb\(255 255 255 \/ \d+%\)$/)
        else expect(value).toMatch(/^0 0 0 1px rgb\(0 0 0 \//)
      }
    )
  })

  // Ticket 03: a filled destructive surface (button, badge, solid IGRPColors) reads white
  // text on --destructive-solid in both themes; the dark --destructive is for text only.
  describe("filled destructive surfaces (4.5:1, hover included)", () => {
    const solid = IGRPColors.solid.destructive
    it.each([
      ["Button destructive", buttonVariants({ variant: "destructive" })],
      ["Badge destructive", badgeVariants({ variant: "destructive" })],
      ["IGRPColors.solid.destructive.bg", `${solid.bg} ${solid.text}`],
      ["IGRPColors.solid.destructive.badge", solid.badge],
      ["IGRPColors.solid.destructive.alert", solid.alert],
    ])("%s", (_, classes) => {
      const own = classes.split(/\s+/).filter((c) => c !== "bg-clip-padding" && (mode === "dark" || !/^dark:/.test(c)))
      const fgName = own
        .map((c) => /^(?:dark:)?text-([a-z-]+)$/.exec(c)?.[1])
        .filter(Boolean)
        .at(-1)
      expect(fgName, "text colour").toBeDefined()
      const fg = fgName === "white" ? WHITE : tok(fgName as string).rgb
      const fills = own.flatMap((c) => {
        const m = /^(?:dark:)?(?:hover:|\[a&\]:hover:)?bg-([a-z-]+)(?:\/(\d+))?$/.exec(c)
        return m ? [{ name: m[1] as string, alpha: m[2] ? Number(m[2]) / 100 : 1 }] : []
      })
      expect(fills.length, "fills").toBeGreaterThan(0)
      for (const { name, alpha } of fills) {
        const fill = flatten({ rgb: tok(name).rgb, alpha: alpha * tok(name).alpha }, surface("background"))
        expectRatio(fg, fill, AA_TEXT, `${fgName} on bg-${name}/${alpha * 100}`)
      }
    })
  })

  if (mode === "light") {
    it("--focus-ring against --input (3:1, R02)", () => {
      expectRatio(tok("focus-ring").rgb, tok("input").rgb, AA_NON_TEXT, "--focus-ring vs --input")
    })
  }

  // Series are the only cue for which line, bar or slice is which.
  describe("chart series (1.4.11 — 3:1)", () => {
    it.each([1, 2, 3, 4, 5, 6, 7, 8])("--chart-%i against --background", (n) => {
      expectRatio(tok(`chart-${n}`).rgb, surface("background"), AA_NON_TEXT, `--chart-${n} on --background`)
    })
  })

  // Ticket 04: the active nav item is marked like a selected row, with the selection tint and the 2px --active-bar.
  describe("active item and selected row (ticket 04)", () => {
    it("--sidebar-active is the selection tint (--sidebar-accent)", () => {
      expect(rawValue(mode === "light" ? ":root {" : ".dark {", "sidebar-active")).toBe("var(--sidebar-accent)")
    })

    it("--active-bar against --sidebar-active (3:1)", () => {
      expectRatio(tok("active-bar").rgb, surface("sidebar-active"), AA_NON_TEXT, "--active-bar on --sidebar-active")
    })

    it("--sidebar-active-foreground on --sidebar-active (4.5:1)", () => {
      expectRatio(tok("sidebar-active-foreground").rgb, surface("sidebar-active"), AA_TEXT, "active nav text")
    })

    // A batch-action bar sits on --muted and must not read as a selected row (--accent).
    if (mode === "dark") {
      it("--muted differs from --accent", () => {
        expect(toHexChannels(tok("muted").rgb)).not.toEqual(toHexChannels(tok("accent").rgb))
      })
    }
  })

  // Canvas «Identidades v3» (Atlântico): checkbox, radio and switch are selected in Atlântico in both themes,
  // with a #5F86C6 edge in dark; the mark, the dot and the thumb on it need their own colour.
  describe("primary hover (--primary-hover)", () => {
    it("--primary-foreground on --primary-hover (4.5:1)", () => {
      expectRatio(tok("primary-foreground").rgb, tok("primary-hover").rgb, AA_TEXT, "button text on hover")
    })
  })

  describe("primary pressed (--primary-active)", () => {
    it("--primary-foreground on --primary-active (4.5:1)", () => {
      expectRatio(tok("primary-foreground").rgb, tok("primary-active").rgb, AA_TEXT, "button text when pressed")
    })
  })

  describe("outline and ghost pressed (--muted-active)", () => {
    it("--foreground on --muted-active (4.5:1)", () => {
      expectRatio(tok("foreground").rgb, tok("muted-active").rgb, AA_TEXT, "outline and ghost text when pressed")
    })
  })

  describe("checked controls (--control-checked)", () => {
    it("--control-checked-foreground on --control-checked (4.5:1)", () => {
      expectRatio(
        tok("control-checked-foreground").rgb,
        tok("control-checked").rgb,
        AA_TEXT,
        "check mark on --control-checked"
      )
    })

    it("--control-checked against --input, the unchecked edge (3:1 is not needed; they must differ)", () => {
      expect(toHexChannels(tok("control-checked").rgb)).not.toEqual(toHexChannels(tok("input").rgb))
    })
  })
})

// Canvas «Identidades v3»: links are underlined in both themes, 1px, 3px away, at 45% of the link colour.
describe("link-underline utility", () => {
  const body = /@utility link-underline\s*\{([^}]*)\}/.exec(css)?.[1] ?? ""

  it("underlines always, 1px thick and 3px away", () => {
    expect(body).toMatch(/text-decoration-line:\s*underline;/)
    expect(body).toMatch(/text-decoration-thickness:\s*1px;/)
    expect(body).toMatch(/text-underline-offset:\s*3px;/)
  })

  it("draws the line at 45% of the link colour", () => {
    expect(body).toMatch(/text-decoration-color:\s*color-mix\(in oklch, currentColor 45%, transparent\);/)
  })

  it("has no per-theme --link-underline token any more", () => {
    expect(css).not.toMatch(/--link-underline:/)
  })
})

describe("focus ring (R02)", () => {
  it("one utility draws a 2px --focus-ring outline with a 2px gap", () => {
    // An outline, not a box-shadow: forced-colours mode keeps outlines and repaints them in a system colour.
    const body = /@utility focus-ring\s*\{([^}]*)\}/.exec(css)?.[1]
    expect(body).toMatch(/outline:\s*2px solid var\(--focus-ring\);/)
    expect(body).toMatch(/outline-offset:\s*2px;/)
  })

  it.each([":root {", ".dark {"])(
    "--focus-ring in %s is a literal colour, so an entity accent cannot change it",
    (selector) => {
      expect(rawValue(selector, "focus-ring")).toMatch(/^oklch\(/)
    }
  )
})
