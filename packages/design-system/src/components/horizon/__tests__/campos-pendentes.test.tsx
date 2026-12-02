import { createRef, useRef, type ReactElement } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPForm, type IGRPFormHandle } from "../form/index.js"
import { IGRPCheckbox } from "../input/checkbox.js"
import { IGRPInputColor } from "../input/color.js"
import { IGRPCombobox } from "../input/combobox.js"
import { IGRPCurrencyField } from "../input/currency.js"
import { IGRPDateField } from "../input/date-field.js"
import { IGRPDateTimeInput } from "../input/date-time.js"
import { IGRPDatePickerInputSingle } from "../input/date-picker/input-single.js"
import { IGRPDatePickerMultiple } from "../input/date-picker/multiple.js"
import { IGRPDatePickerRange } from "../input/date-picker/range.js"
import { IGRPDatePickerSingle } from "../input/date-picker/single.js"
import { IGRPInputFile } from "../input/file.js"
import { IGRPIdentifierField } from "../input/identifier-field.js"
import { IGRPLookupField } from "../input/lookup.js"
import { IGRPMultiSelect } from "../input/multi-select.js"
import { IGRPInputNumber } from "../input/number.js"
import { IGRPInputPhone } from "../input/phone.js"
import { IGRPRadioGroup } from "../input/radio-group.js"
import { IGRPSelect } from "../input/select.js"
import { IGRPSwitch } from "../input/switch.js"
import { IGRPTagInput } from "../input/tag-input.js"
import { IGRPTextarea } from "../input/textarea.js"
import { IGRPInputTime } from "../input/time.js"
import { IGRPInputAddOn } from "../input/with-addons.js"
import { IGRPRichTextEditor } from "../rich-text/editor.js"
import { useIGRPActionBarHeight } from "../use-action-bar-height.js"

// Record 66: a disabled field without `disabledReason` shows neither help nor error (board «Campo»), in every field.

const options = [{ value: "a", label: "A" }]
const help = { label: "Campo", helperText: "Ajuda", disabled: true }

/** Each field, disabled with help and an error. `name` makes it form-bound inside a form. */
const fields: [string, (name?: string) => ReactElement][] = [
  ["IGRPCombobox", (name) => <IGRPCombobox name={name} {...help} errorText="Erro" options={options} />],
  ["IGRPMultiSelect", (name) => <IGRPMultiSelect name={name} {...help} errorText="Erro" options={options} />],
  ["IGRPTagInput", (name) => <IGRPTagInput name={name} {...help} error="Erro" value={[]} onValueChange={vi.fn()} />],
  ["IGRPInputColor", (name) => <IGRPInputColor name={name} {...help} error="Erro" />],
  ["IGRPInputFile", (name) => <IGRPInputFile name={name} {...help} error="Erro" />],
  ["IGRPInputFile dropzone", (name) => <IGRPInputFile name={name} {...help} error="Erro" variant="dropzone" />],
  ["IGRPDatePickerSingle", (name) => <IGRPDatePickerSingle name={name} {...help} error="Erro" />],
  [
    "IGRPDatePickerMultiple",
    (name) => <IGRPDatePickerMultiple name={name} {...help} error="Erro" onDateChange={vi.fn()} />,
  ],
  ["IGRPDatePickerRange", (name) => <IGRPDatePickerRange name={name} {...help} error="Erro" onDateChange={vi.fn()} />],
  [
    "IGRPDatePickerInputSingle",
    (name) => <IGRPDatePickerInputSingle name={name} label="Campo" helperText="Ajuda" error="Erro" disabledPicker />,
  ],
  ["IGRPDateField", (name) => <IGRPDateField name={name} {...help} error="Erro" />],
  ["IGRPDateTimeInput", (name) => <IGRPDateTimeInput name={name} {...help} error="Erro" />],
  ["IGRPInputTime", (name) => <IGRPInputTime name={name} {...help} error="Erro" />],
  ["IGRPInputNumber", (name) => <IGRPInputNumber name={name} {...help} error="Erro" />],
  ["IGRPCurrencyField", (name) => <IGRPCurrencyField name={name} {...help} error="Erro" />],
  ["IGRPIdentifierField", (name) => <IGRPIdentifierField name={name} {...help} error="Erro" documentType="nif" />],
  ["IGRPInputPhone", (name) => <IGRPInputPhone name={name} {...help} error="Erro" />],
  ["IGRPSelect", (name) => <IGRPSelect name={name} {...help} error="Erro" options={options} />],
  ["IGRPTextarea", (name) => <IGRPTextarea name={name} {...help} error="Erro" />],
  ["IGRPCheckbox", (name) => <IGRPCheckbox name={name} {...help} error="Erro" />],
  ["IGRPSwitch", (name) => <IGRPSwitch name={name} {...help} error="Erro" />],
  ["IGRPRadioGroup", (name) => <IGRPRadioGroup name={name} {...help} error="Erro" options={options} />],
  ["IGRPInputAddOn", (name) => <IGRPInputAddOn name={name} {...help} error="Erro" options={options} />],
  ["IGRPRichTextEditor", (name) => <IGRPRichTextEditor name={name} {...help} error="Erro" />],
  [
    "IGRPLookupField",
    (name) => (
      <IGRPLookupField name={name ?? "lk"} {...help} errorText="Erro" onLookup={vi.fn()} lookupLabel="Procurar" />
    ),
  ],
]

function inForm(field: ReactElement) {
  const schema = z.object({ f: z.any() })
  return (
    <IGRPForm schema={schema} formRef={createRef<IGRPFormHandle<typeof schema>>()} onSubmit={vi.fn()}>
      {field}
    </IGRPForm>
  )
}

describe("disabled without a reason: neither help nor error", () => {
  it.each(fields)("%s", (_, field) => {
    render(field())
    expect(screen.queryByText("Ajuda")).toBeNull()
    expect(screen.queryByText("Erro")).toBeNull()
    for (const node of document.querySelectorAll("[aria-describedby]")) {
      for (const id of node.getAttribute("aria-describedby")!.split(" ")) {
        expect(id.endsWith("-description") || id.endsWith("-error")).toBe(false)
      }
    }
  })

  it.each(fields)("%s inside a form", (_, field) => {
    render(inForm(field("f")))
    expect(screen.queryByText("Ajuda")).toBeNull()
    expect(screen.queryByText("Erro")).toBeNull()
  })
})

describe("help text is 13 px (record 62)", () => {
  it.each([
    ["IGRPInputColor", <IGRPInputColor key="c" label="Cor" helperText="Ajuda" />],
    [
      "IGRPDatePickerMultiple",
      <IGRPDatePickerMultiple key="m" label="Datas" helperText="Ajuda" onDateChange={vi.fn()} />,
    ],
    ["IGRPDatePickerRange", <IGRPDatePickerRange key="r" label="Período" helperText="Ajuda" onDateChange={vi.fn()} />],
  ])("%s", (_, ui) => {
    render(ui)
    const help = screen.getByText("Ajuda")
    expect(help).toHaveClass("text-[13px]", "leading-[1.4]")
    expect(help.className).not.toMatch(/\btext-(xs|sm)\b/)
  })
})

describe("IGRPSwitch (board «Switch», record 61)", () => {
  it("the save error is a polite status, still described and announced", async () => {
    render(<IGRPSwitch label="Alertas" onSave={() => Promise.reject("Sem rede.")} />)
    const control = screen.getByRole("switch", { name: "Alertas" })
    await userEvent.click(control)
    expect(await screen.findByRole("status")).toHaveTextContent("Sem rede.")
    expect(screen.queryByRole("alert")).toBeNull()
    expect(control).toHaveAccessibleDescription("Sem rede.")
  })

  it("the row label has weight 400, with and without a form", () => {
    render(<IGRPSwitch label="Alertas" />)
    expect(screen.getByText("Alertas")).toHaveClass("font-normal")
  })

  it("the row label has weight 400 inside a form", () => {
    render(inForm(<IGRPSwitch name="f" label="Alertas" />))
    expect(screen.getByText("Alertas")).toHaveClass("font-normal")
  })
})

describe("IGRPCurrencyField showEuro (board «Escudos e datas»)", () => {
  const euro = /^≈ 113,37\s€ ao câmbio fixo de 110,265\.$/

  it("says the amount in euros under the field, in place of the help", () => {
    render(<IGRPCurrencyField id="v" label="Valor" helperText="Ajuda" value={1250050} showEuro />)
    expect(screen.getByText(euro)).toHaveAttribute("id", "v-description")
    expect(screen.queryByText("Ajuda")).toBeNull()
  })

  it("keeps the help while empty, and the error wins", () => {
    const { rerender } = render(<IGRPCurrencyField id="v" label="Valor" helperText="Ajuda" value={null} showEuro />)
    expect(screen.getByText("Ajuda")).toBeInTheDocument()
    rerender(<IGRPCurrencyField id="v" label="Valor" value={1250050} error="Erro" showEuro />)
    expect(screen.queryByText(euro)).toBeNull()
  })

  it("inside a form, from the form value", () => {
    const schema = z.object({ f: z.any() })
    render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={vi.fn()}
        defaultValues={{ f: 1250050 }}
      >
        <IGRPCurrencyField name="f" label="Valor" showEuro />
      </IGRPForm>
    )
    expect(screen.getByText(euro)).toBeInTheDocument()
  })

  it("is off by default", () => {
    render(<IGRPCurrencyField label="Valor" value={1250050} />)
    expect(screen.queryByText(euro)).toBeNull()
  })
})

describe("--action-bar-h (record 62)", () => {
  const root = document.documentElement.style

  function Bar({ height }: { height: number }) {
    const ref = useRef<HTMLDivElement>(null)
    useIGRPActionBarHeight(ref)
    return (
      <div
        ref={(node) => {
          if (node) Object.defineProperty(node, "offsetHeight", { configurable: true, value: height })
          ref.current = node
        }}
      />
    )
  }

  afterEach(() => vi.unstubAllGlobals())

  it("two bars: the taller one counts, and the variable stays until the last one leaves", () => {
    const one = render(<Bar height={56} />)
    const two = render(<Bar height={72} />)
    expect(root.getPropertyValue("--action-bar-h")).toBe("72px")
    two.unmount()
    expect(root.getPropertyValue("--action-bar-h")).toBe("56px")
    expect(root.scrollPaddingBottom).toContain("var(--action-bar-h")
    one.unmount()
    expect(root.getPropertyValue("--action-bar-h")).toBe("")
    expect(root.scrollPaddingBottom).toBe("")
  })

  it("below 480 px of height the bar is static, so nothing is reserved", () => {
    let listener: (() => void) | undefined
    const media = {
      matches: true,
      addEventListener: (_: string, fn: () => void) => (listener = fn),
      removeEventListener: vi.fn(),
    }
    const matchMedia = vi.fn(() => media)
    vi.stubGlobal("matchMedia", matchMedia)
    const { unmount } = render(<Bar height={56} />)
    expect(matchMedia).toHaveBeenCalledWith("(max-height: 479px)")
    expect(root.getPropertyValue("--action-bar-h")).toBe("0px")
    media.matches = false
    act(() => listener?.())
    expect(root.getPropertyValue("--action-bar-h")).toBe("56px")
    unmount()
    expect(media.removeEventListener).toHaveBeenCalled()
  })
})
