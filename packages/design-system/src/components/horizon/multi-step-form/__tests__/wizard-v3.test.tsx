import { describe, it, expect } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPForm } from "../../form/index.js"
import { IGRPInputText } from "../../input/text.js"
import { IGRPStepperProcess } from "../../process/stepper.js"
import { IGRPMultiStepForm } from "../index.js"
import type { IGRPWizardStep } from "../context.js"
import { IGRPMultiStepFormHeader } from "../header.js"
import {
  IGRPMultiStepFormFooter,
  IGRPMultiStepFormNext,
  IGRPMultiStepFormPrevious,
  IGRPMultiStepFormSubmit,
} from "../footer.js"
import { IGRPMultiStepFormSteps } from "../steps.js"

const formRef = { current: null }

const mk = (keys: string[]): IGRPWizardStep[] =>
  keys.map((key) => ({ key, title: `T${key}`, description: `D${key}`, fields: [], component: <p>content {key}</p> }))

const list = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-slot="stepper"]')!
const compact = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-slot="multi-step-form-compact"]')!

function Wizard({ steps = mk(["a", "b", "c"]), initialStep }: { steps?: IGRPWizardStep[]; initialStep?: number }) {
  return (
    <IGRPMultiStepForm steps={steps} initialStep={initialStep}>
      <IGRPMultiStepFormHeader />
      <IGRPMultiStepFormSteps />
      <IGRPMultiStepFormFooter>
        <IGRPMultiStepFormPrevious />
        <IGRPMultiStepFormNext />
        <IGRPMultiStepFormSubmit />
      </IGRPMultiStepFormFooter>
    </IGRPMultiStepForm>
  )
}

describe("step title focus", () => {
  it("renders the step title as an h2 (sr-only by default) and does not focus it on mount", () => {
    render(<Wizard />)
    const h2 = screen.getByRole("heading", { level: 2, name: "Ta" })
    expect(h2).toHaveAttribute("tabindex", "-1")
    expect(h2).toHaveClass("sr-only")
    expect(h2).not.toHaveFocus()
  })

  it("moves focus to the new step's title on next and previous", async () => {
    render(<Wizard />)
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }))
    expect(await screen.findByRole("heading", { level: 2, name: "Tb" })).toHaveFocus()
    await userEvent.click(screen.getByRole("button", { name: "Anterior" }))
    expect(await screen.findByRole("heading", { level: 2, name: "Ta" })).toHaveFocus()
  })

  it("showTitle makes the title visible", () => {
    render(
      <IGRPMultiStepForm steps={mk(["a"])}>
        <IGRPMultiStepFormSteps showTitle />
      </IGRPMultiStepForm>
    )
    expect(screen.getByRole("heading", { level: 2, name: "Ta" })).not.toHaveClass("sr-only")
  })
})

describe("header screen reader texts", () => {
  it("announces «Etapa n de m», the completed and current state, and keeps future steps readable", () => {
    const { container } = render(<Wizard initialStep={2} />)
    const l = list(container)
    const done = within(l).getByRole("button", { name: /Etapa 1 de 3: Ta.*concluída/ })
    expect(done).toBeInTheDocument()
    const current = l.querySelector('[aria-current="step"]')!
    expect(current).toHaveTextContent("Etapa 2 de 3: Tb")
    const future = l.querySelector('[aria-disabled="true"]')!
    expect(future).toHaveTextContent("Etapa 3 de 3: Tc")
    expect(l.innerHTML).not.toMatch(/opacity-/)
  })

  it("a completed step is a button that goes back, even when the header is not navigable", async () => {
    const { container } = render(<Wizard initialStep={2} />)
    await userEvent.click(within(list(container)).getByRole("button", { name: /Ta/ }))
    expect(await screen.findByRole("heading", { level: 2, name: "Ta" })).toHaveFocus()
    expect(within(list(container)).queryAllByRole("button")).toEqual([])
  })
})

describe("compact view", () => {
  it("shows «Etapa n de m», the title and the next step below md; the list is hidden there", () => {
    const { container } = render(<Wizard initialStep={2} />)
    const c = compact(container)
    expect(c).toHaveClass("md:hidden")
    expect(list(container).parentElement).toHaveClass("max-md:hidden")
    expect(c).toHaveTextContent("Etapa 2 de 3")
    expect(within(c).getByText("Tb")).toBeInTheDocument()
    expect(within(c).getByText("Db · a seguir: Tc")).toBeInTheDocument()
  })

  it("omits «a seguir» on the last step", () => {
    const { container } = render(<Wizard initialStep={3} />)
    expect(within(compact(container)).getByText("Dc")).toBeInTheDocument()
  })
})

describe("step errors", () => {
  const schema = z.object({ name: z.string().min(3) })
  const steps: IGRPWizardStep[] = [
    {
      key: "a",
      title: "Ta",
      description: "Da",
      fields: ["name"],
      component: <IGRPInputText name="name" label="Nome" />,
    },
    ...mk(["b"]),
  ]

  it("Next with errors marks the step with «!», says how many fields to fix, and focuses the first invalid field", async () => {
    const { container } = render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={() => {}} defaultValues={{ name: "" }}>
        <Wizard steps={steps} />
      </IGRPForm>
    )
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }))
    const item = list(container).querySelector<HTMLElement>('[data-slot="stepper-item"]')!
    expect(await within(item).findByText("1 campo por corrigir")).toHaveClass("text-destructive")
    expect(item.querySelector('[data-slot="stepper-indicator"]')).toHaveTextContent("!")
    expect(screen.getByRole("textbox", { name: /Nome/ })).toHaveFocus()
  })

  it("the stepErrors prop overrides the derived count", () => {
    const { container } = render(
      <IGRPMultiStepForm steps={mk(["a", "b"])}>
        <IGRPMultiStepFormHeader stepErrors={{ b: 2 }} />
      </IGRPMultiStepForm>
    )
    expect(within(list(container)).getByText("2 campos por corrigir")).toBeInTheDocument()
  })

  // Seen in Storybook: the error line made one step taller, and items-center pushed the others down.
  it("steps align to the top, so an error line under one step does not move the others", () => {
    const { container } = render(
      <IGRPMultiStepForm steps={mk(["a", "b"])}>
        <IGRPMultiStepFormHeader stepErrors={{ a: 1 }} />
      </IGRPMultiStepForm>
    )
    for (const item of container.querySelectorAll("[data-slot=stepper-item]")) expect(item).toHaveClass("items-start")
  })
})

describe("footer", () => {
  it("Previous sits at the start of the row", async () => {
    render(<Wizard initialStep={2} />)
    expect(screen.getByRole("button", { name: "Anterior" })).toHaveClass("me-auto")
  })

  it("Submit shows its pending label while the form submits", async () => {
    render(
      <IGRPForm schema={z.object({})} formRef={formRef} onSubmit={() => new Promise<void>(() => {})}>
        <IGRPMultiStepForm steps={mk(["a"])}>
          <IGRPMultiStepFormSubmit loadingText="A criar a conta…" />
        </IGRPMultiStepForm>
      </IGRPForm>
    )
    await userEvent.click(screen.getByRole("button", { name: "Submeter" }))
    expect(await screen.findByRole("button", { name: /A criar a conta…/ })).toHaveAttribute("aria-disabled", "true")
  })
})

describe("no external TooltipProvider", () => {
  it("renders a navigable wizard with a blocked step and the process stepper, and their tooltips open", async () => {
    const steps: IGRPWizardStep[] = [{ ...mk(["a"])[0]!, blockingMessage: () => "Indique o nome" }, ...mk(["b"])]
    render(
      <IGRPForm schema={z.object({})} formRef={formRef} onSubmit={() => {}}>
        <IGRPMultiStepForm steps={steps}>
          <IGRPMultiStepFormHeader navigable />
          <IGRPMultiStepFormNext />
        </IGRPMultiStepForm>
        <IGRPStepperProcess
          currentStep={2}
          steps={[
            { step: 1, stepKey: "p", title: "Pedido" },
            { step: 2, stepKey: "q", title: "Análise" },
          ]}
        >
          <p />
        </IGRPStepperProcess>
      </IGRPForm>
    )
    await userEvent.hover(
      screen.getByRole("button", { name: "Próximo" }).closest('[data-slot="tooltip-trigger-wrapper"]')!
    )
    expect((await screen.findAllByRole("tooltip"))[0]).toHaveTextContent("Indique o nome")
  })
})

describe("IGRPStepperProcess screen reader texts", () => {
  it("announces «Etapa n de m», «concluída» and aria-disabled", () => {
    render(
      <IGRPStepperProcess
        currentStep={2}
        steps={[
          { step: 1, stepKey: "a", title: "Pedido", status: "completed" },
          { step: 2, stepKey: "b", title: "Análise" },
          { step: 3, stepKey: "c", title: "Fecho", disabled: true },
        ]}
      >
        <p />
      </IGRPStepperProcess>
    )
    expect(screen.getByRole("button", { name: /Etapa 1 de 3: Pedido.*concluída/ })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Etapa 3 de 3: Fecho/ })).toHaveAttribute("aria-disabled", "true")
  })
})
