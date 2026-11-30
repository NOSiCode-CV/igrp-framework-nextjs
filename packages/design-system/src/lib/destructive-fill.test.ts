import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

/**
 * Ticket 03: white text sits on --destructive-solid. In dark, --destructive is a light
 * coral for text and icons, so white text on it falls near 2:1.
 */
describe("destructive fill", () => {
  const src = join(import.meta.dirname, "..")
  const sources = (readdirSync(join(src, "components"), { recursive: true }) as string[])
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$|__tests__/.test(f))
    .map((f) => [f, readFileSync(join(src, "components", f), "utf8")] as const)

  it("inspects the component sources", () => {
    expect(sources.length).toBeGreaterThan(100)
  })

  it("no class string puts white destructive text on the text-only --destructive", () => {
    const offenders = sources
      .filter(([, code]) =>
        code
          .split("\n")
          .some((line) => /(?<![\w-])bg-destructive(?![\w/-])/.test(line) && /text-destructive-foreground/.test(line))
      )
      .map(([f]) => f)
    expect(offenders).toEqual([])
  })
})
