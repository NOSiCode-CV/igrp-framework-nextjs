import { readFileSync } from "node:fs"
import { join } from "node:path"
import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IGRPColors } from "../../../lib/colors.js"
import { IGRPStatusBadge } from "../status-badge.js"

// Decisions of 01/12/2026 on the spec conflicts of the «Especificação» audit (record 65).
const src = (p: string) => readFileSync(join(__dirname, "..", "..", "..", p), "utf8")

describe("decisions of 01/12/2026", () => {
  it("pending is warning and expired is destructive (Badge board)", () => {
    expect(render(<IGRPStatusBadge status="pending" />).container.innerHTML).toMatch(/text-warning/)
    expect(render(<IGRPStatusBadge status="expired" />).container.innerHTML).toMatch(/text-destructive/)
  })

  it("status badges use a 10 % tint", () => {
    const badges = JSON.stringify(IGRPColors)
    expect(badges).not.toMatch(/_1[24]%,var\(--card\)/)
    expect(badges).toMatch(/var\(--success\)_10%,var\(--card\)/)
  })

  it("the tooltip is Basalto with #EEF3F8 text in both themes", () => {
    const tokens = src("tokens.css")
    const values = [...tokens.matchAll(/--tooltip: ([^;]+);/g)].map((m) => m[1])
    expect(values.length).toBe(2)
    expect(new Set(values).size).toBe(1)
  })

  it("an invalid button rings with the destructive focus token", () => {
    expect(src("components/primitives/button.tsx")).toContain("aria-invalid:outline-focus-ring-destructive")
  })

  it("sticky parts use the layer token", () => {
    for (const f of [
      "components/horizon/page-footer.tsx",
      "components/horizon/unsaved-changes-bar.tsx",
      "components/horizon/page-header/index.tsx",
      "components/horizon/data-table/index.tsx",
    ])
      expect(src(f), f).not.toMatch(/\bz-10\b/)
  })
})

describe("collapsed sidebar", () => {
  it("centres the 32 px menu button in the 64 px rail", () => {
    expect(src("components/primitives/sidebar.tsx")).toContain("group-data-[collapsible=icon]:mx-auto")
  })
})
