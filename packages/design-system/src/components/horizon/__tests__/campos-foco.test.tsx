import { createRef, useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPFieldDescription } from "../field-description.js"
import { IGRPForm, type IGRPFormHandle } from "../form/index.js"
import { IGRPFormList } from "../form/form-list.js"
import { IGRPInputText } from "../input/text.js"
import { IGRPInputAddOn } from "../input/with-addons.js"
import { IGRPPageFooter } from "../page-footer.js"
import { IGRPUnsavedChangesBar } from "../unsaved-changes-bar.js"

// Record 62: boards «Campo» and «Formulário».

describe("help id", () => {
  it("is {id}-description, as on the board", () => {
    render(<IGRPFieldDescription id="codigo" helperText="Use maiúsculas." />)
    expect(screen.getByText("Use maiúsculas.")).toHaveAttribute("id", "codigo-description")
  })

  it("IGRPInputText points aria-describedby at it", () => {
    render(<IGRPInputText id="codigo" label="Código" helperText="Use maiúsculas." />)
    expect(screen.getByRole("textbox")).toHaveAttribute("aria-describedby", "codigo-description")
  })
})

describe("IGRPInputText", () => {
  it("a disabled field without a reason shows neither help nor error", () => {
    render(<IGRPInputText id="c" label="Código" helperText="Ajuda" error="Erro" disabled />)
    expect(screen.queryByText("Ajuda")).toBeNull()
    expect(screen.queryByText("Erro")).toBeNull()
    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-describedby")
  })

  it("a disabled field with a reason still says why", () => {
    render(<IGRPInputText id="c" label="Código" helperText="Ajuda" disabled disabledReason="Definido pelo convite." />)
    expect(screen.getByText("Definido pelo convite.")).toBeInTheDocument()
  })

  it("marks the field disabled, so the label turns muted", () => {
    render(<IGRPInputText id="c" label="Código" disabled />)
    expect(screen.getByRole("textbox").closest("[data-slot=field]")).toHaveAttribute("data-disabled", "true")
  })

  it("16 px text below 768 px, and the error edge comes from aria-invalid only", () => {
    render(<IGRPInputText id="c" label="Código" error="Erro" />)
    const input = screen.getByRole("textbox")
    expect(input).toHaveClass("text-base", "md:text-sm")
    expect(input.classList.contains("text-sm")).toBe(false)
    expect(input.classList.contains("border-destructive")).toBe(false)
    expect(input).toHaveAttribute("aria-invalid", "true")
  })

  it("inside a form: data-disabled on the item, 13 px message, no help while disabled", async () => {
    const schema = z.object({ code: z.string() })
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ code: "" }}
      >
        <IGRPInputText name="code" label="Código" helperText="Ajuda" disabled />
        <IGRPInputText name="other" label="Outro" error="Erro do outro" />
      </IGRPForm>
    )
    expect(screen.getByRole("textbox", { name: "Código" }).closest("[data-slot=form-item]")).toHaveAttribute(
      "data-disabled",
      "true"
    )
    expect(screen.queryByText("Ajuda")).toBeNull()
    expect(screen.getByText("Erro do outro").closest("[data-slot=form-message]")?.className).not.toMatch(/text-xs/)
  })
})

describe("IGRPInputAddOn", () => {
  it("has the control edge and radius, red on error (WCAG 1.4.11)", () => {
    render(<IGRPInputAddOn id="v" label="Valor" options={[{ value: "cve", label: "CVE" }]} error="Erro" />)
    const wrapper = screen.getByRole("textbox").parentElement!
    expect(wrapper).toHaveClass(
      "border-input",
      "rounded-control",
      "has-[[aria-invalid=true]]:border-destructive",
      "has-[[aria-invalid=true]]:outline-focus-ring-destructive"
    )
    expect(wrapper.classList.contains("rounded-md")).toBe(false)
  })
})

describe("IGRPForm", () => {
  const schema = z.object({ name: z.string().min(2, "Indique o nome.") })

  it("the global error is a destructive IGRPAlert that describes the form", async () => {
    const formRef = createRef<IGRPFormHandle<typeof schema>>()
    render(
      <IGRPForm
        id="cliente"
        schema={schema}
        formRef={formRef}
        onSubmit={vi.fn().mockRejectedValue(new Error("x"))}
        defaultValues={{ name: "Ana" }}
      >
        <IGRPInputText name="name" label="Nome" />
      </IGRPForm>
    )
    const form = document.querySelector("form")!
    expect(form).not.toHaveAttribute("aria-describedby")
    await act(() => formRef.current!.submit())
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveAttribute("id", "cliente-error")
    expect(form).toHaveAttribute("aria-describedby", "cliente-error")
    await waitFor(() => expect(alert.closest("[tabindex='-1']")).toHaveFocus())
  })

  it("the error summary says «label: message» and links to the control's id", async () => {
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ name: "" }}
      >
        <IGRPInputText name="name" label="Nome completo" required />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    const summary = await screen.findByRole("region", { name: /Corrija/ })
    const link = screen.getAllByRole("link").find((l) => summary.contains(l))!
    expect(link).toHaveTextContent(/^Nome completo: Indique o nome\.$/)
    expect(link).toHaveAttribute("href", `#${screen.getByRole("textbox", { name: /Nome completo/ }).id}`)
  })

  it("shows the «* obrigatório» legend, hidden by CSS when no field is required", () => {
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ name: "" }}
      >
        <IGRPInputText name="name" label="Nome" required />
      </IGRPForm>
    )
    const note = document.querySelector("[data-slot=form-required-note]")!
    expect(note).toHaveTextContent("* obrigatório")
    expect(note).toHaveAttribute("aria-hidden", "true")
    expect(note).toHaveClass("hidden", "in-[form:has([aria-required=true],[required])]:block")
  })
})

describe("IGRPFormList removal", () => {
  type Item = { label: string }
  function List({ initial, allowEmpty }: { initial: Item[]; allowEmpty?: boolean }) {
    const [items, setItems] = useState(initial)
    return (
      <IGRPFormList<Item>
        id="uris"
        label="URIs"
        value={items}
        onChange={setItems}
        defaultItem={{ label: "novo" }}
        allowEmpty={allowEmpty}
        computeLabel={(item) => item.label}
        renderItem={(item) => <span>{item.label}</span>}
        removeBehavior="confirm"
      />
    )
  }

  it("asks «Remover {label}?», says it can be added back, and announces «{label} removido.»", async () => {
    const user = userEvent.setup()
    render(<List initial={[{ label: "URI 1" }, { label: "URI 2" }]} />)
    await user.click(screen.getByRole("button", { name: "Remover item 2" }))
    const dialog = screen.getByRole("alertdialog", { name: "Remover URI 2?" })
    expect(dialog).toHaveAccessibleDescription("Pode voltar a adicioná-lo antes de guardar.")
    await user.click(screen.getByRole("button", { name: "Remover" }))
    expect(screen.getByRole("status")).toHaveTextContent("URI 2 removido.")
  })

  it("moves focus to the previous item's remove button, else to Add", async () => {
    const user = userEvent.setup()
    render(<List initial={[{ label: "um" }, { label: "dois" }]} allowEmpty />)
    await user.click(screen.getByRole("button", { name: "Remover item 2" }))
    await user.click(screen.getByRole("button", { name: "Remover" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Remover item 1" })).toHaveFocus())

    await user.click(screen.getByRole("button", { name: "Remover item 1" }))
    await user.click(screen.getByRole("button", { name: "Remover" }))
    await waitFor(() => expect(screen.getByRole("button", { name: "Adicionar" })).toHaveFocus())
  })
})

describe("fixed action bars reserve their height for scroll", () => {
  const root = document.documentElement.style

  it.each([
    ["IGRPPageFooter", () => <IGRPPageFooter isSticky>Ações</IGRPPageFooter>],
    ["IGRPUnsavedChangesBar", () => <IGRPUnsavedChangesBar submitLabel="Guardar" onCancel={vi.fn()} />],
  ])("%s", (_, ui) => {
    const { unmount, container } = render(ui())
    expect(root.getPropertyValue("--action-bar-h")).toMatch(/px$/)
    expect(root.scrollPaddingBottom).toContain("var(--action-bar-h")
    expect(container.firstElementChild).toHaveClass("pb-[calc(16px+env(safe-area-inset-bottom))]")
    unmount()
    expect(root.getPropertyValue("--action-bar-h")).toBe("")
    expect(root.scrollPaddingBottom).toBe("")
  })

  it("the unsaved-changes bar says «A guardar…» while pending", () => {
    render(<IGRPUnsavedChangesBar submitLabel="Guardar" pending onCancel={vi.fn()} />)
    expect(screen.getByText("A guardar…")).toBeInTheDocument()
  })
})
