import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { IGRPAvatar } from "../avatar.js"

// The task card had to use the Avatar primitive: IGRPAvatar cut the initials «AL» to «A».
describe("IGRPAvatar fallback", () => {
  it.each([
    ["AL", "AL"],
    ["al", "AL"],
    ["Ana Lopes", "AL"],
    ["Ana Maria Lopes", "AL"],
    ["Ana", "A"],
    ["  Rui   Tavares ", "RT"],
  ])("«%s» → «%s»", (fallback, expected) => {
    render(<IGRPAvatar fallback={fallback} />)
    expect(screen.getByText(expected)).toBeInTheDocument()
  })
})
