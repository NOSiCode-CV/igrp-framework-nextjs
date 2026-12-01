import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { Button } from "../button.js"
import { Checkbox } from "../checkbox.js"
import { Input } from "../input.js"
import { Stepper, StepperItem, StepperTrigger } from "../stepper.js"
import { Tabs, TabsList, TabsTrigger } from "../tabs.js"
import { Textarea } from "../textarea.js"

// jsdom computes no Tailwind, so the look of a state can only be read from its classes.
// The state itself (disabled, aria-invalid) is asserted through the public API first.

describe("disabled controls without opacity (ticket 01, A6)", () => {
  const expectMuted = (el: HTMLElement) => {
    expect(el.className).not.toMatch(/opacity-50/)
    expect(el).toHaveClass("disabled:bg-muted", "disabled:text-muted-foreground")
  }

  it("Button", () => {
    render(<Button disabled>Guardar</Button>)
    const button = screen.getByRole("button", { name: "Guardar" })
    expect(button).toBeDisabled()
    expectMuted(button)
  })

  it.each(["destructive", "secondary", "outline"] as const)("Button %s keeps the muted fill", (variant) => {
    render(
      <Button variant={variant} disabled>
        Guardar
      </Button>
    )
    expectMuted(screen.getByRole("button", { name: "Guardar" }))
  })

  // No box behind a ghost or link that is off: only the text turns muted.
  it.each(["ghost", "link"] as const)("Button %s: muted text, no fill", (variant) => {
    render(
      <Button variant={variant} disabled>
        Guardar
      </Button>
    )
    const button = screen.getByRole("button", { name: "Guardar" })
    expect(button).toBeDisabled()
    expect(button.className).not.toMatch(/opacity/)
    expect(button.className).not.toMatch(/disabled:bg-/)
    expect(button).toHaveClass("disabled:text-muted-foreground")
  })

  it("Input", () => {
    render(<Input aria-label="Nome" disabled />)
    const input = screen.getByRole("textbox", { name: "Nome" })
    expect(input).toBeDisabled()
    expectMuted(input)
  })

  it("Textarea", () => {
    render(<Textarea aria-label="Notas" disabled />)
    const textarea = screen.getByRole("textbox", { name: "Notas" })
    expect(textarea).toBeDisabled()
    expectMuted(textarea)
  })

  it("Checkbox, also when checked", () => {
    render(<Checkbox aria-label="Aceito" disabled defaultChecked />)
    const checkbox = screen.getByRole("checkbox", { name: "Aceito" })
    expect(checkbox).toBeDisabled()
    expect(checkbox.className).not.toMatch(/opacity-50/)
    // Important, so it wins over the checked, partial and dark fills.
    expect(checkbox).toHaveClass("disabled:bg-muted!", "disabled:text-muted-foreground!")
  })

  it("TabsTrigger", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" disabled>
            B
          </TabsTrigger>
        </TabsList>
      </Tabs>
    )
    const tab = screen.getByRole("tab", { name: "B" })
    expect(tab).toBeDisabled()
    expectMuted(tab)
  })

  it("StepperTrigger of a future, disabled step", () => {
    render(
      <Stepper value={1}>
        <StepperItem step={1}>
          <StepperTrigger>Um</StepperTrigger>
        </StepperItem>
        <StepperItem step={2} disabled>
          <StepperTrigger>Dois</StepperTrigger>
        </StepperItem>
      </Stepper>
    )
    const step = screen.getByRole("button", { name: "Dois" })
    expect(step).toBeDisabled()
    expect(step.className).not.toMatch(/opacity/)
    expect(step).toHaveClass("disabled:text-muted-foreground")
  })
})

describe("invalid field without the translucent halo (ticket 01, A12)", () => {
  const expectSolidError = (el: HTMLElement) => {
    expect(el).toHaveAttribute("aria-invalid", "true")
    expect(el.className).not.toMatch(/ring-destructive\/|ring-ring-invalid|aria-invalid:ring-3/)
    expect(el).toHaveClass("aria-invalid:border-destructive")
    // Fields use the --focus-ring-destructive token (record 62); the Button still names --destructive directly.
    expect(el.className).toMatch(/aria-invalid:outline-(focus-ring-)?destructive(?![\w-])/)
  }

  it("Input", () => {
    render(<Input aria-label="Nome" aria-invalid />)
    expectSolidError(screen.getByRole("textbox", { name: "Nome" }))
  })

  it("Textarea", () => {
    render(<Textarea aria-label="Notas" aria-invalid />)
    expectSolidError(screen.getByRole("textbox", { name: "Notas" }))
  })

  it("Checkbox", () => {
    render(<Checkbox aria-label="Aceito" aria-invalid />)
    expectSolidError(screen.getByRole("checkbox", { name: "Aceito" }))
  })

  it("Button", () => {
    render(<Button aria-invalid>Enviar</Button>)
    expectSolidError(screen.getByRole("button", { name: "Enviar" }))
  })
})

describe("pendente do ticket 01: campo desativado com motivo, no escuro", () => {
  // `dark:bg-input/30` vence `aria-disabled:bg-muted` no escuro; precisa do par `dark:aria-disabled:`, como `dark:disabled:`.
  it("input e textarea com aria-disabled mantêm o bg-muted no escuro", () => {
    render(
      <>
        <Input aria-disabled readOnly aria-label="a" />
        <Textarea aria-disabled readOnly aria-label="b" />
      </>
    )
    expect(screen.getByLabelText("a")).toHaveClass("dark:aria-disabled:bg-muted")
    expect(screen.getByLabelText("b")).toHaveClass("dark:aria-disabled:bg-muted")
  })
})
