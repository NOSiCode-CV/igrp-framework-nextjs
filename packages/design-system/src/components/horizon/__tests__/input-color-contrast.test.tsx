import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"

import { IGRPInputColor, igrpContrastRatio, igrpContrastLevel } from "../input/color.js"

describe("igrpContrastRatio", () => {
  it("follows WCAG relative luminance", () => {
    expect(igrpContrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5)
    expect(igrpContrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5)
    // Order does not matter.
    expect(igrpContrastRatio("#ffffff", "#777777")).toBeCloseTo(igrpContrastRatio("#777777", "#ffffff"), 5)
    expect(igrpContrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2)
  })

  it("maps a ratio to a level", () => {
    expect(igrpContrastLevel(4.5)).toBe("pass")
    expect(igrpContrastLevel(4.49)).toBe("warn")
    expect(igrpContrastLevel(3)).toBe("warn")
    expect(igrpContrastLevel(2.99)).toBe("fail")
  })
})

describe("IGRPInputColor contrastWith", () => {
  it("shows the ratio with the locale's decimal separator and the pass message", () => {
    const onContrastChange = vi.fn()
    render(
      <IGRPInputColor label="Cor" defaultValue="#000000" contrastWith="#ffffff" onContrastChange={onContrastChange} />
    )
    expect(screen.getByText("Contraste 21,0:1. Legível.")).toBeInTheDocument()
    // The sample is drawn by a pseudo-element, so contrast checkers do not report it as page text.
    expect(document.querySelector('[data-sample="Botão de exemplo"]')).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByLabelText("Cor")).not.toHaveAttribute("aria-invalid")
    expect(onContrastChange).toHaveBeenLastCalledWith(21, "pass")
  })

  it("floors the shown ratio so a failing 4.48 never reads 4,5", () => {
    render(<IGRPInputColor label="Cor" defaultValue="#777777" contrastWith="#ffffff" />)
    expect(screen.getByText(/^Contraste 4,4:1\. Serve para texto grande/)).toBeInTheDocument()
  })

  it("marks the field invalid below 3:1, without a live region", () => {
    const onContrastChange = vi.fn()
    render(
      <IGRPInputColor label="Cor" defaultValue="#ffff00" contrastWith="#ffffff" onContrastChange={onContrastChange} />
    )
    const message = screen.getByText(/Abaixo de 3:1 não é possível guardar/)
    const picker = screen.getByLabelText("Cor")
    expect(picker).toHaveAttribute("aria-invalid", "true")
    expect(picker.getAttribute("aria-describedby")).toContain(message.id)
    expect(message.closest("[aria-live],[role=alert],[role=status]")).toBeNull()
    expect(onContrastChange).toHaveBeenLastCalledWith(expect.any(Number), "fail")
  })

  it("shows nothing without contrastWith", () => {
    render(<IGRPInputColor label="Cor" defaultValue="#000000" />)
    expect(screen.queryByText(/Contraste/)).toBeNull()
  })
})
