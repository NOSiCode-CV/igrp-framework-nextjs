import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

/**
 * DS v3: weights 400 to 800 only (spec, «Tipografia»). The template loads exactly those, so a lighter or
 * heavier class is faked by the browser from the nearest face, and anything under 400 is harder to read.
 */
describe("font weights", () => {
  const src = join(import.meta.dirname, "..")
  const repo = join(src, "..", "..", "..")
  const read = (dir: string) =>
    (readdirSync(dir, { recursive: true }) as string[])
      .filter((f) => /\.(tsx?|css)$/.test(f) && !/\.test\.tsx?$|__tests__|node_modules/.test(f))
      .map((f) => [join(dir, f), readFileSync(join(dir, f), "utf8")] as const)
  const sources = [
    ...read(src),
    ...read(join(repo, "packages", "framework", "next-ui", "src")),
    ...read(join(repo, "templates", "demo-v1", "src")),
  ]

  it("inspects the sources", () => {
    expect(sources.length).toBeGreaterThan(100)
  })

  it("no source uses a weight under 400 or over 800", () => {
    const outside = /(?<![\w-])font-(thin|extralight|light|black|\[(100|200|300|900)\])(?![\w-])/
    expect(sources.filter(([, code]) => outside.test(code)).map(([f]) => f)).toEqual([])
  })
})
