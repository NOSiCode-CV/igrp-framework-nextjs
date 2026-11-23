import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPTabs } from "../tabs.js"
import { IGRPBanner } from "../banner.js"
import { IGRPInputNumber } from "../input/number.js"
import { IGRPStepperProcess } from "../process/stepper.js"
import { IGRPPageHeader } from "../page-header/index.js"
import { IGRPHeadline } from "../typography/headline.js"
import IGRPRadarChartInner from "../charts/radar-chart-inner.js"

vi.mock("next/navigation", () => ({ useRouter: () => ({ back: vi.fn(), push: vi.fn() }) }))

// jsdom computes no Tailwind: where the defect is a colour or a visibility state, the class is all
// there is to read. Everything else goes through roles, ARIA, tags, tabIndex and focus.

describe("ticket 01 · A3: IGRPTabs active indicator", () => {
  it("draws the underline indicator in --active-bar, not --primary", () => {
    render(
      <IGRPTabs
        variant="underline"
        items={[
          { value: "a", label: "Alpha", content: null },
          { value: "b", label: "Beta", content: null },
        ]}
      />
    )
    const active = screen.getByRole("tab", { name: "Alpha", selected: true })
    expect(active).toHaveClass("data-active:after:bg-active-bar")
    expect(active.className).not.toMatch(/after:bg-primary/)
  })
})

describe("ticket 01 · A6/A12: IGRPInputNumber", () => {
  const wrapperOf = () => screen.getByRole("spinbutton").parentElement as HTMLElement

  it("a disabled field is muted, not translucent", () => {
    render(<IGRPInputNumber name="qtd" label="Quantidade" disabled />)
    expect(screen.getByRole("spinbutton")).toBeDisabled()
    expect(wrapperOf().className).not.toMatch(/opacity-50/)
    expect(wrapperOf()).toHaveClass("bg-muted", "text-muted-foreground")
  })

  it("an invalid field has a solid edge and a red focus ring, without the halo", async () => {
    render(<IGRPInputNumber name="qtd" label="Quantidade" error="Obrigatório" />)
    const input = screen.getByRole("spinbutton")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(wrapperOf().className).not.toMatch(/ring-ring-invalid/)
    expect(wrapperOf()).toHaveClass("border-destructive")

    await userEvent.click(input)
    expect(wrapperOf()).toHaveClass("focus-ring", "outline-destructive")
  })
})

describe("ticket 01 · A7", () => {
  it("the banner X is a 32px box (44px on touch) named from the catalog", () => {
    render(<IGRPBanner variant="announcement" message="Manutenção às 18h" />)
    const close = screen.getByRole("button", { name: "Dispensar" })
    expect(close).toHaveClass("size-8", "pointer-coarse:size-11")
    expect(close.className).not.toMatch(/opacity-70/)
  })

  it("the number field steppers are out of the Tab order but still work by mouse and keyboard", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<IGRPInputNumber name="qtd" label="Quantidade" value={1} onChange={onChange} />)

    const up = screen.getByRole("button", { name: /aumentar|incrementar/i })
    const down = screen.getByRole("button", { name: /diminuir|decrementar/i })
    expect(up).toHaveAttribute("tabindex", "-1")
    expect(down).toHaveAttribute("tabindex", "-1")

    await user.tab()
    expect(screen.getByRole("spinbutton")).toHaveFocus()
    await user.tab()
    expect(up).not.toHaveFocus()
    expect(down).not.toHaveFocus()

    await user.click(up)
    expect(onChange).toHaveBeenLastCalledWith(2)
    screen.getByRole("spinbutton").focus()
    await user.keyboard("{ArrowDown}")
    expect(onChange).toHaveBeenCalled()
  })
})

describe("ticket 01 · A8: IGRPStepperProcess", () => {
  const steps = [
    { step: 1, stepKey: "a", title: "Pedido", status: "completed" as const },
    { step: 2, stepKey: "b", title: "Análise" },
  ]

  it("uses text-xs and no reduced opacity", () => {
    render(
      <IGRPStepperProcess currentStep={2} steps={steps}>
        <p />
      </IGRPStepperProcess>
    )
    for (const button of screen.getAllByRole("button", { name: /Pedido|Análise/ })) {
      expect(button.className).not.toMatch(/text-\[10px\]|opacity-70/)
      expect(button).toHaveClass("text-xs")
      expect(button.innerHTML).not.toMatch(/opacity-70/)
    }
  })

  it("shows a completed step's title on focus as well as on hover", () => {
    render(
      <IGRPStepperProcess currentStep={2} steps={steps}>
        <p />
      </IGRPStepperProcess>
    )
    const title = screen.getByRole("heading", { name: "Pedido" })
    expect(title).toHaveClass("group-hover/step:not-sr-only", "group-focus-within/step:not-sr-only")
  })
})

describe("ticket 01 · B9: IGRPPageHeader heading level", () => {
  it("is an h1 by default, at the size it had before (h3 style)", () => {
    render(<IGRPPageHeader title="Pedidos" />)
    const heading = screen.getByRole("heading", { level: 1, name: "Pedidos" })
    expect(heading).toHaveClass("text-2xl", "lg:text-3xl")
    expect(heading).not.toHaveClass("text-4xl")
  })

  it("lets the app pick another level, independent of the size", () => {
    render(<IGRPPageHeader title="Pedidos" level="h2" variant="h1" />)
    const heading = screen.getByRole("heading", { level: 2, name: "Pedidos" })
    expect(heading).toHaveClass("text-4xl")
  })

  it("IGRPHeadline separates the tag (as) from the size (variant)", () => {
    render(<IGRPHeadline title="Secção" as="h2" variant="h5" />)
    const heading = screen.getByRole("heading", { level: 2, name: "Secção" })
    expect(heading).toHaveClass("text-lg")
  })
})

describe("ticket 01 · B10: radar chart", () => {
  it("has the keyboard accessibility layer", () => {
    // Recharts needs a measured box; jsdom reports 0.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      width: 400,
      height: 300,
      top: 0,
      left: 0,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    })
    const { container } = render(
      <IGRPRadarChartInner
        data={[
          { axis: "A", v: 1 },
          { axis: "B", v: 2 },
          { axis: "C", v: 3 },
        ]}
        radars={[{ dataKey: "v", name: "Valor" }]}
        angleAxisKey="axis"
        width={400}
        height={300}
      />
    )
    expect(container.querySelector('svg[role="application"][tabindex="0"]')).not.toBeNull()
  })
})
