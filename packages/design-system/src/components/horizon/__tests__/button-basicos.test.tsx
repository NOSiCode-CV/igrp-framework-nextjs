import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { cn } from "cn"
import { buttonVariants } from "../../primitives/button.js"
import { IGRPButton } from "../button.js"
import { IGRPTooltip } from "../tooltip.js"

// Canvas boards «Botão» and «Tooltip» (audit of the «Especificação» page, record 64).
describe("Button · canvas «Botão»", () => {
  it("text sizes set a min-height, never a fixed height (WCAG 1.4.12)", () => {
    expect(buttonVariants({ size: "default" })).toContain("min-h-(--control-h)")
    expect(buttonVariants({ size: "sm" })).toContain("min-h-8")
    expect(buttonVariants({ size: "lg" })).toContain("min-h-11")
    for (const size of ["default", "sm", "lg"] as const) {
      expect(buttonVariants({ size })).not.toMatch(/(?<![\w-])h-(\(|\d)/)
    }
  })

  it("ghost hover is --muted in both themes; outline rests on a transparent fill", () => {
    expect(buttonVariants({ variant: "ghost" })).not.toMatch(/(^|\s)dark:/)
    expect(buttonVariants({ variant: "outline" })).toContain("bg-transparent")
    expect(buttonVariants({ variant: "outline" })).not.toContain("bg-card")
  })

  it("link: weight 500 and padding 0 4px", () => {
    const link = cn(buttonVariants({ variant: "link" }))
    expect(link).toContain("font-medium")
    expect(link).not.toContain("font-normal")
    expect(link).toContain("px-1")
    expect(link).not.toContain("px-(--control-px)")
  })
})

describe("IGRPButton · canvas «Botão»", () => {
  it("disabled without a reason stays focusable, aria-disabled, and ignores clicks", async () => {
    const onClick = vi.fn()
    render(
      <IGRPButton disabled onClick={onClick}>
        Guardar
      </IGRPButton>
    )
    const button = screen.getByRole("button", { name: "Guardar" })
    expect(button).not.toBeDisabled()
    expect(button).toHaveAttribute("aria-disabled", "true")
    expect(button).toHaveClass("bg-muted", "text-muted-foreground", "cursor-not-allowed")
    await userEvent.tab()
    expect(button).toHaveFocus()
    await userEvent.click(button)
    await userEvent.keyboard("{Enter}")
    expect(onClick).not.toHaveBeenCalled()
  })

  it("disabled does not submit its form, by click or by Enter in a field", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <input aria-label="nome" />
        <IGRPButton type="submit" disabled>
          Guardar
        </IGRPButton>
      </form>
    )
    await userEvent.click(screen.getByRole("button"))
    await userEvent.type(screen.getByLabelText("nome"), "a{Enter}")
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("the disabled reason opens in a tooltip on focus, without a native title", async () => {
    render(
      <IGRPButton disabled disabledReason="Preencha o nome">
        Criar departamento
      </IGRPButton>
    )
    const button = screen.getByRole("button", { name: "Criar departamento" })
    expect(button).not.toHaveAttribute("title")
    await userEvent.tab()
    expect(button).toHaveFocus()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Preencha o nome")
    // Closed, the reason text describes it; open, the tooltip does instead (never both: record 67).
    expect(button).toHaveAccessibleDescription("Preencha o nome")
  })

  it("below 768 px the reason is visible text under the button, still its description", () => {
    render(
      <IGRPButton disabled disabledReason="Preencha o nome">
        Criar departamento
      </IGRPButton>
    )
    const button = screen.getByRole("button")
    const reason = document.getElementById(button.getAttribute("aria-describedby") ?? "")
    expect(reason).toHaveTextContent("Preencha o nome")
    expect(button).not.toContainElement(reason)
    expect(reason).toHaveClass("hidden", "max-md:block", "text-[13px]", "text-muted-foreground")
  })

  it("loading keeps the width: the label stays, invisible, under the spinner and the loading text", () => {
    render(
      <IGRPButton loading loadingText="A guardar…">
        Guardar alterações
      </IGRPButton>
    )
    const button = screen.getByRole("button", { name: "A guardar…" })
    const label = screen.getByText("Guardar alterações")
    expect(button).toContainElement(label)
    expect(label).toHaveClass("invisible")
    expect(screen.getByText("A guardar…")).toHaveClass("absolute", "inset-0")
  })

  it("the spinner is 14 px beside a label", () => {
    render(<IGRPButton loading>Guardar</IGRPButton>)
    expect(screen.getByRole("button").querySelector("svg")).toHaveClass("size-3.5")
  })

  it("an icon-only button shows its aria-label in a tooltip", async () => {
    render(<IGRPButton size="icon" iconName="Ellipsis" aria-label="Mais ações" />)
    await userEvent.tab()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Mais ações")
  })

  it("an icon-only button inside an IGRPTooltip shows only that tooltip", async () => {
    render(
      <IGRPTooltip label="Copiar ID do cliente">
        <IGRPButton size="icon" iconName="Copy" aria-label="Copiar" />
      </IGRPTooltip>
    )
    await userEvent.tab()
    const tooltips = await screen.findAllByRole("tooltip")
    expect(tooltips).toHaveLength(1)
    expect(tooltips[0]).toHaveTextContent("Copiar ID do cliente")
  })
})
