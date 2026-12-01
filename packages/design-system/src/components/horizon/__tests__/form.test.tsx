import { describe, expect, it, vi } from "vitest"
import { createRef, useState } from "react"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { toast } from "sonner"
import { z } from "zod"

import { IGRPForm, type IGRPFormHandle } from "../form/index.js"
import { IGRPInputText } from "../input/text.js"
import { IGRPFormField } from "../form/form-field.js"
import { Input } from "../../primitives/input.js"

const schema = z.object({
  name: z.string().min(1, "Name is required"),
})
type Schema = typeof schema

// After the M1 Slot-forwarding fix, IGRPInputText's form-context branch wires
// label↔input via FormControl's id forwarding. We use the accessible name query
// here as a regression guard: if the fix breaks, getByRole({name}) will fail
// and these tests will catch it.

describe("IGRPForm a11y", () => {
  it("associates the FormLabel with the underlying input element (clicking label focuses input)", async () => {
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<Schema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ name: "" }}
      >
        <IGRPInputText name="name" label="Email address" />
      </IGRPForm>
    )

    const input = screen.getByRole("textbox", { name: "Email address" }) as HTMLInputElement
    expect(input.tagName).toBe("INPUT")

    // Clicking the label should focus the input — the canonical accessibility contract.
    const label = screen.getByText("Email address")
    await userEvent.click(label)
    expect(document.activeElement).toBe(input)
  })

  it("wires aria-invalid + aria-describedby through FormControl after a validation error", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={vi.fn()} defaultValues={{ name: "" }}>
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await formRef.current!.submit()

    const input = screen.getByRole("textbox", { name: "Name" })
    await waitFor(() => {
      expect(input).toHaveAttribute("aria-invalid", "true")
    })
    expect(input.getAttribute("aria-describedby")).toMatch(/form-item-message/)
  })
})

describe("IGRPForm", () => {
  it("submits valid values via the formRef.submit() handle", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const formRef = createRef<IGRPFormHandle<Schema>>()

    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={onSubmit} defaultValues={{ name: "" }}>
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement
    await userEvent.type(input, "Alice")

    await formRef.current!.submit()

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })
    expect(onSubmit).toHaveBeenCalledWith({ name: "Alice" })
  })

  it("does not call onSubmit when Zod validation fails", async () => {
    const onSubmit = vi.fn()
    const formRef = createRef<IGRPFormHandle<Schema>>()

    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={onSubmit} defaultValues={{ name: "" }}>
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await formRef.current!.submit()

    // Once under the field and once in the error summary.
    await waitFor(() => {
      expect(screen.getAllByText(/Name is required/)).toHaveLength(2)
    })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("surfaces a global error and shows it in the banner when onSubmit throws", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    const onSubmit = vi.fn().mockRejectedValue(new Error("Server down"))

    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={onSubmit} defaultValues={{ name: "Bob" }}>
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await formRef.current!.submit()

    // The catalog message, never the thrown one; an alert that takes focus.
    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("Não foi possível enviar o formulário. Tente novamente.")
    expect(screen.queryByText("Server down")).toBeNull()
    // The IGRPAlert sits in a wrapper that takes focus (record 62).
    expect(alert.parentElement).toHaveAttribute("tabindex", "-1")
    await waitFor(() => expect(alert.parentElement).toHaveFocus())
  })

  it("shows the app's own message only when it sets it explicitly in onError", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    render(
      <IGRPForm
        schema={schema}
        formRef={formRef}
        onSubmit={vi.fn().mockRejectedValue(new Error("Server down"))}
        onError={() => formRef.current!.setGlobalError("O NIF já existe.")}
        defaultValues={{ name: "Bob" }}
      >
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await formRef.current!.submit()

    expect(await screen.findByRole("alert")).toHaveTextContent("O NIF já existe.")
  })

  it("ignores a second submit while the first one runs", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    let finish!: () => void
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={onSubmit} defaultValues={{ name: "Bob" }}>
        <IGRPInputText name="name" label="Name" />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )

    const save = screen.getByRole("button", { name: "Guardar" })
    await userEvent.click(save)
    await userEvent.click(save)
    await formRef.current!.submit()
    expect(onSubmit).toHaveBeenCalledTimes(1)

    finish()
    await waitFor(() => expect(formRef.current!.isSubmitting).toBe(false))
    await userEvent.click(save)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2))
  })

  it("does not clobber user input when defaultValues identity changes but the user has typed (isDirty guard)", async () => {
    function Wrapper() {
      const [defaults, setDefaults] = useState({ name: "Initial" })
      return (
        <>
          <button type="button" onClick={() => setDefaults({ name: "Refreshed" })}>
            update-defaults
          </button>
          <IGRPForm
            schema={schema}
            formRef={createRef<IGRPFormHandle<Schema>>()}
            onSubmit={vi.fn()}
            defaultValues={defaults}
          >
            <IGRPInputText name="name" label="Name" />
          </IGRPForm>
        </>
      )
    }

    render(<Wrapper />)

    const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement
    await waitFor(() => expect(input.value).toBe("Initial"))

    // User types — form becomes dirty.
    await userEvent.clear(input)
    await userEvent.type(input, "User edit")
    expect(input.value).toBe("User edit")

    // Parent updates defaultValues — must NOT clobber dirty user input.
    await userEvent.click(screen.getByRole("button", { name: "update-defaults" }))
    expect(input.value).toBe("User edit")
  })

  it("does sync new defaultValues into a pristine form (no isDirty)", async () => {
    function Wrapper() {
      const [defaults, setDefaults] = useState({ name: "Initial" })
      return (
        <>
          <button type="button" onClick={() => setDefaults({ name: "Refreshed" })}>
            update-defaults
          </button>
          <IGRPForm
            schema={schema}
            formRef={createRef<IGRPFormHandle<Schema>>()}
            onSubmit={vi.fn()}
            defaultValues={defaults}
          >
            <IGRPInputText name="name" label="Name" />
          </IGRPForm>
        </>
      )
    }

    render(<Wrapper />)
    const input = screen.getByRole("textbox", { name: "Name" }) as HTMLInputElement
    await waitFor(() => expect(input.value).toBe("Initial"))

    await userEvent.click(screen.getByRole("button", { name: "update-defaults" }))

    await waitFor(() => {
      expect(input.value).toBe("Refreshed")
    })
  })
})

describe("IGRPForm resetKey", () => {
  function Harness() {
    const [record, setRecord] = useState({ id: 1, name: "Alice" })
    return (
      <>
        <button type="button" onClick={() => setRecord({ id: 2, name: "Bob" })}>
          next
        </button>
        <IGRPForm
          schema={schema}
          formRef={createRef<IGRPFormHandle<Schema>>()}
          onSubmit={vi.fn()}
          defaultValues={{ name: record.name }}
          resetKey={record.id}
        >
          <IGRPInputText name="name" label="Name" />
        </IGRPForm>
      </>
    )
  }

  it("replaces dirty values with the new defaults when resetKey changes", async () => {
    render(<Harness />)
    const input = screen.getByRole("textbox", { name: "Name" })
    await userEvent.clear(input)
    await userEvent.type(input, "typed")

    await userEvent.click(screen.getByRole("button", { name: "next" }))

    await waitFor(() => expect(input).toHaveValue("Bob"))
  })
})

describe("IGRPForm consumer options", () => {
  const typeSchema = z.object({ kind: z.string(), url: z.string().optional() })

  it("re-renders a render-prop child on a watched value", async () => {
    render(
      <IGRPForm
        schema={typeSchema}
        formRef={createRef<IGRPFormHandle<typeof typeSchema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ kind: "internal" }}
      >
        {(form) => (
          <>
            <IGRPInputText name="kind" label="Kind" />
            {form.watch("kind") === "external" && <IGRPInputText name="url" label="URL" type="url" />}
          </>
        )}
      </IGRPForm>
    )

    expect(screen.queryByRole("textbox", { name: "URL" })).toBeNull()
    const kind = screen.getByRole("textbox", { name: "Kind" })
    await userEvent.clear(kind)
    await userEvent.type(kind, "external")
    expect(await screen.findByRole("textbox", { name: "URL" })).toHaveAttribute("type", "url")
  })

  it("skips the banner and console with showInlineError={false} and onError", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    const onError = vi.fn()
    const log = vi.spyOn(console, "error").mockImplementation(() => {})

    render(
      <IGRPForm
        schema={schema}
        formRef={formRef}
        onSubmit={vi.fn().mockRejectedValue(new Error("Server down"))}
        onError={onError}
        showInlineError={false}
        defaultValues={{ name: "Bob" }}
      >
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await formRef.current!.submit()

    await waitFor(() => expect(onError).toHaveBeenCalled())
    expect(screen.queryByText("Server down")).toBeNull()
    expect(log).not.toHaveBeenCalled()
    log.mockRestore()
  })

  it("passes reValidationMode through: onBlur re-validation leaves the error up while typing", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    render(
      <IGRPForm
        schema={schema}
        formRef={formRef}
        onSubmit={vi.fn()}
        reValidationMode="onBlur"
        defaultValues={{ name: "" }}
      >
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await formRef.current!.submit()
    const input = screen.getByRole("textbox", { name: "Name" })
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "true"))

    await userEvent.type(input, "a")
    expect(input).toHaveAttribute("aria-invalid", "true")
    await userEvent.tab()
    await waitFor(() => expect(input).toHaveAttribute("aria-invalid", "false"))
  })

  it("lets IGRPFormField take its control from the form context", () => {
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<Schema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ name: "Ana" }}
      >
        <IGRPFormField name="name" label="Name">
          {(field) => <Input {...field} />}
        </IGRPFormField>
      </IGRPForm>
    )

    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Ana")
  })
})

describe("IGRPForm submission failures (code review of ticket 01)", () => {
  it("submits again after onError throws", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    const onSubmit = vi.fn().mockRejectedValue(new Error("Server down"))
    render(
      <IGRPForm
        schema={schema}
        formRef={formRef}
        onSubmit={onSubmit}
        onError={() => {
          throw new Error("onError broke")
        }}
        defaultValues={{ name: "Bob" }}
      >
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await expect(formRef.current!.submit()).rejects.toThrow("onError broke")
    await waitFor(() => expect(formRef.current!.isSubmitting).toBe(false))
    await formRef.current!.submit().catch(() => {})
    expect(onSubmit).toHaveBeenCalledTimes(2)
  })

  it("focuses the global error again on a second failure with the same message", async () => {
    const formRef = createRef<IGRPFormHandle<Schema>>()
    render(
      <IGRPForm
        schema={schema}
        formRef={formRef}
        onSubmit={vi.fn().mockRejectedValue(new Error("Server down"))}
        defaultValues={{ name: "Bob" }}
      >
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await formRef.current!.submit()
    await waitFor(() => expect(screen.getByRole("alert").parentElement).toHaveFocus())
    const first = screen.getByRole("alert")

    screen.getByRole("textbox", { name: "Name" }).focus()
    await formRef.current!.submit()
    // A new alert node, so screen readers announce it again, and it takes focus again.
    await waitFor(() => expect(screen.getByRole("alert").parentElement).toHaveFocus())
    expect(screen.getByRole("alert")).not.toBe(first)
  })

  it("keeps the showToastOnError toast open, like every error toast", async () => {
    const error = vi.spyOn(toast, "error")
    const formRef = createRef<IGRPFormHandle<Schema>>()
    render(
      <IGRPForm
        schema={schema}
        formRef={formRef}
        onSubmit={vi.fn().mockRejectedValue(new Error("Server down"))}
        showToastOnError
        defaultValues={{ name: "Bob" }}
      >
        <IGRPInputText name="name" label="Name" />
      </IGRPForm>
    )

    await formRef.current!.submit()
    expect(error).toHaveBeenCalledWith(
      "Erro ao submeter formulário",
      expect.objectContaining({ duration: Number.POSITIVE_INFINITY })
    )
    error.mockRestore()
  })
})
