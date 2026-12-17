// Achados Crítico/Alto que a auditoria v3 do App Center (SP7) encontrou em aberto no código do DS.
import { afterEach, describe, expect, it, vi } from "vitest"
import type { ReactNode } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useForm, useWatch, type FieldValues } from "react-hook-form"

import { Form } from "../../primitives/form.js"
import { IGRPLabel } from "../label.js"
import { IGRPInputAddOn } from "../input/with-addons.js"
import {
  IGRPModalDialog,
  IGRPModalDialogContent,
  IGRPModalDialogFooter,
  IGRPModalDialogHeader,
  IGRPModalDialogTitle,
} from "../modal-dialog.js"
import { IGRPStepperProcess } from "../process/stepper.js"
import { IGRPStatsCard } from "../stats-card.js"
import { IGRPAlert } from "../alert.js"

afterEach(() => vi.restoreAllMocks())

describe("IGRPLabel (D35#2, D35#3, DS11)", () => {
  it("links with htmlFor and keeps id as the label's own id", () => {
    render(
      <>
        <IGRPLabel label="Nome" htmlFor="campo" id="rotulo" />
        <input id="campo" />
      </>
    )
    expect(screen.getByRole("textbox", { name: "Nome" })).toBeInTheDocument()
    expect(screen.getByText("Nome").closest("label")).toHaveAttribute("id", "rotulo")
  })

  it("still links through a bare id, with a deprecation warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <>
        <IGRPLabel label="Nome" id="antigo" />
        <input id="antigo" />
      </>
    )
    expect(screen.getByRole("textbox", { name: "Nome" })).toBeInTheDocument()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("htmlFor"))
  })

  it("does not point at an id no control has", () => {
    render(<IGRPLabel label="Solto" />)
    expect(screen.getByText("Solto").closest("label")).not.toHaveAttribute("for")
  })

  it("renders children when there is no label prop", () => {
    render(
      <>
        <IGRPLabel htmlFor="email">Email</IGRPLabel>
        <input id="email" />
      </>
    )
    expect(screen.getByRole("textbox", { name: "Email" })).toBeInTheDocument()
  })

  it("DS fields no longer warn: they pass htmlFor", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<IGRPInputAddOn label="Telefone" name="tel" options={[{ value: "+238", label: "+238" }]} />)
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("IGRPLabel"))
  })
})

function Harness({ children }: { children: ReactNode }) {
  const form = useForm<FieldValues>({ defaultValues: { tel: "" } })
  const values = useWatch({ control: form.control })
  return (
    <Form {...form}>
      <form noValidate>
        {children}
        <output data-testid="values">{JSON.stringify(values)}</output>
      </form>
    </Form>
  )
}

describe("IGRPInputAddOn (D34#2)", () => {
  it("submits under its name in a native form", () => {
    render(
      <form data-testid="f">
        <IGRPInputAddOn label="Telefone" name="tel" defaultValue="999" options={[{ value: "+238", label: "+238" }]} />
      </form>
    )
    const data = new FormData(screen.getByTestId("f") as HTMLFormElement)
    expect(data.get("tel")).toBe("999")
  })

  it("binds to the IGRPForm context", async () => {
    render(
      <Harness>
        <IGRPInputAddOn label="Telefone" name="tel" options={[{ value: "+238", label: "+238" }]} />
      </Harness>
    )
    await userEvent.type(screen.getByRole("textbox", { name: "Telefone" }), "991")
    expect(JSON.parse(screen.getByTestId("values").textContent || "{}")).toEqual({ tel: "991" })
  })
})

describe("IGRPModalDialog (D38#1, D38#2)", () => {
  function Dialog() {
    return (
      <IGRPModalDialog open>
        <IGRPModalDialogContent>
          <IGRPModalDialogHeader stickyHeader>
            <IGRPModalDialogTitle>Título</IGRPModalDialogTitle>
          </IGRPModalDialogHeader>
          <p>corpo</p>
          <IGRPModalDialogFooter>
            <button type="button">Guardar</button>
          </IGRPModalDialogFooter>
        </IGRPModalDialogContent>
      </IGRPModalDialog>
    )
  }

  it("keeps the close button above the sticky header, which leaves room for it", () => {
    render(<Dialog />)
    const close = document.querySelector("[data-slot=dialog-close]") as HTMLElement
    expect(close.className).toMatch(/\bz-20\b/)
    const header = document.querySelector("[data-igrp-slot=modal-dialog-header]") as HTMLElement
    expect(header.className).toMatch(/\bpr-12\b/)
  })

  it("scrolls the body, not the whole dialog", () => {
    render(<Dialog />)
    const content = document.querySelector("[data-slot=dialog-content]") as HTMLElement
    expect(content.className).not.toMatch(/\boverflow-auto\b/)
    const body = document.querySelector("[data-igrp-slot=modal-dialog-body]") as HTMLElement
    expect(body.className).toMatch(/\boverflow-y-auto\b/)
    expect(body).toContainElement(screen.getByText("corpo"))
    expect(body).not.toContainElement(screen.getByText("Guardar"))
    expect(body).not.toContainElement(screen.getByText("Título"))
  })
})

describe("IGRPStepperProcess (D10#3)", () => {
  it("fills its container instead of 90 % of the viewport", () => {
    const { container } = render(
      <IGRPStepperProcess currentStep={1} steps={[{ step: 1, stepKey: "a", title: "Pedido" }]}>
        {() => null}
      </IGRPStepperProcess>
    )
    expect(container.innerHTML).not.toContain("w-[90vw]")
  })
})

describe("colored text on a neutral surface (DS1)", () => {
  it("IGRPStatsCard titleColored/valueColored use the role text, not *-foreground", () => {
    render(
      <IGRPStatsCard title="Incidentes" value={7} titleColored valueColored cardVariant="success" showIcon={false} />
    )
    expect(screen.getByText("Incidentes").className).toMatch(/\btext-success\b/)
    expect(screen.getByText("7").className).toMatch(/\btext-success\b/)
    expect(screen.getByText("7").className).not.toMatch(/foreground/)
  })

  it("IGRPAlert solid without its fill uses the role text", () => {
    render(
      <IGRPAlert variant="solid" color="success" bgColored={false} title="Feito">
        Guardado
      </IGRPAlert>
    )
    const box = screen.getByRole("status")
    expect(box.className).toMatch(/\btext-success\b/)
    expect(box.className).not.toMatch(/text-success-foreground/)
  })
})
