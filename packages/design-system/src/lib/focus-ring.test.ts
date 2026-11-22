import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

/**
 * R02: one focus indicator everywhere, the `focus-ring` utility in tokens.css (2px of
 * --focus-ring, 2px gap). A component that draws its own ring from `--ring` or `--primary`
 * follows the entity accent or the shadcn 50 % halo, and two rings appear on composites.
 */
describe("focus indicator", () => {
  const src = join(import.meta.dirname, "..")
  const repo = join(src, "..", "..", "..")
  const read = (dir: string, files: RegExp) =>
    (readdirSync(dir, { recursive: true }) as string[])
      .filter((f) => files.test(f) && !/\.test\.tsx?$|__tests__|node_modules/.test(f))
      .map((f) => [join(dir, f), readFileSync(join(dir, f), "utf8")] as const)
  // The framework chrome, the Storybook and the template read these tokens too: `--ring` and `--sidebar-ring`
  // are aliases kept for the apps, and can only go once no source in the repository uses them.
  const sources = [
    ...read(src, /\.(tsx?|css)$/),
    ...read(join(repo, "packages", "framework", "next-ui", "src"), /\.(tsx?|css)$/),
    ...read(join(repo, "packages", "design-system-storybook", "src"), /\.css$/),
    ...read(join(repo, "templates", "demo-v1", "src"), /\.(tsx?|css)$/),
  ]

  const offenders = (pattern: RegExp) => sources.filter(([, code]) => pattern.test(code)).map(([f]) => f)

  it("inspects the component sources", () => {
    expect(sources.length).toBeGreaterThan(100)
  })

  it("no source colours a ring, outline or border from --ring, --sidebar-ring or --primary", () => {
    expect(offenders(/(?<![\w-])(ring|outline|border)-(ring|sidebar-ring)(?![\w-])/)).toEqual([])
    expect(offenders(/(?<![\w-])(ring|outline)-primary(?![\w-])/)).toEqual([])
  })

  it("no source draws a focus ring of its own instead of focus-ring", () => {
    // A ring width or outline width under a focus state; `ring-0` / `outline-none` (turning one off) is fine.
    const ownRing =
      /(focus(-visible|-within)?(\/[\w-]+)?|:focus-visible\]|focused=true\]\/day|active=true\]):(ring|outline)-(?!0(?![\w-])|none|hidden)(\d|\[)/
    expect(offenders(ownRing)).toEqual([])
  })
})

describe("invalid border", () => {
  // R03: a translucent --destructive edge falls under 3:1 on the dark card (/50 is about 2.8:1).
  const src = join(import.meta.dirname, "..")
  const sources = (readdirSync(src, { recursive: true }) as string[])
    .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$|__tests__/.test(f))
    .map((f) => [f, readFileSync(join(src, f), "utf8")] as const)

  it("inspects the component sources", () => {
    expect(sources.length).toBeGreaterThan(100)
  })

  it("is solid --destructive, never a translucent one", () => {
    const translucent = /invalid[\w\-[\]=*:]*:border-destructive\//
    expect(sources.filter(([, code]) => translucent.test(code)).map(([f]) => f)).toEqual([])
  })
})
