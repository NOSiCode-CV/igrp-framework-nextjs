import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { IGRPColors, IGRPColorObjectRole, IGRPColorObjectVariants, igrpColorText } from "./colors.js"

/** Every slot, flattened to `[role, color, slot]` for exhaustive assertions. */
const everySlot = IGRPColorObjectRole.flatMap((role) =>
  IGRPColorObjectVariants.map((color) => [role, color, IGRPColors[role][color]] as const)
)

describe("IGRPColors", () => {
  it("covers every color for every role", () => {
    expect(everySlot).toHaveLength(IGRPColorObjectRole.length * IGRPColorObjectVariants.length)
  })

  describe("bgStatic", () => {
    it.each(everySlot)("%s/%s carries no interactive state variant", (_role, _color, slot) => {
      // Non-interactive surfaces (cards, panels) use this slot, so a `hover:` /
      // `focus:` class leaking in would apply a state the surface never enters.
      expect(slot.bgStatic).not.toMatch(/[a-z-]+:/)
    })

    it.each(everySlot)("%s/%s is bg with the state variants removed", (_role, _color, slot) => {
      const expected = slot.bg
        .split(" ")
        .filter((token) => !token.includes(":"))
        .join(" ")

      expect(slot.bgStatic).toBe(expected)
    })

    it.each(everySlot)("%s/%s still declares a background", (_role, _color, slot) => {
      expect(slot.bgStatic).toMatch(/^bg-/)
    })
  })
})

describe("igrpColorText", () => {
  it("returns the coloured text class, not the on-fill foreground", () => {
    expect(igrpColorText("success")).toBe("text-success")
    expect(igrpColorText("primary")).toBe("text-link")
  })

  it.each(IGRPColorObjectVariants)("%s is not the on-fill (solid) text class", (color) => {
    expect(igrpColorText(color)).not.toBe(IGRPColors.solid[color].text)
  })
})

describe("primary as a text colour", () => {
  // `--primary` is Atlântico in both themes, so `text-primary` on the dark page is 1.88:1.
  // `--link` is the primary-as-text token: Atlântico in light, Névoa in dark.
  const src = join(import.meta.dirname, "..")
  const sources = (readdirSync(src, { recursive: true }) as string[])
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$|__tests__/.test(f))
    .map((f) => [f, readFileSync(join(src, f), "utf8")] as const)

  it("inspects the component sources", () => {
    expect(sources.length).toBeGreaterThan(100)
  })

  it("no source uses text-, stroke- or fill-primary; it uses the link colour", () => {
    const offenders = sources
      .filter(([, code]) => /(?<![\w-])(text|stroke|fill)-primary(?![\w-])/.test(code))
      .map(([f]) => f)
    expect(offenders).toEqual([])
  })
})
