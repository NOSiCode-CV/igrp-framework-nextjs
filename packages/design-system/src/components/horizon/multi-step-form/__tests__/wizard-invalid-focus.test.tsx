import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactNode } from "react"
import { z } from "zod"

import { IGRPForm } from "../../form/index.js"
import { IGRPInputText } from "../../input/text.js"
import { IGRPInputNumber } from "../../input/number.js"
import { IGRPTextarea } from "../../input/textarea.js"
import { IGRPSelect } from "../../input/select.js"
import { IGRPCombobox } from "../../input/combobox.js"
import { IGRPMultiSelect } from "../../input/multi-select.js"
import { IGRPCheckbox } from "../../input/checkbox.js"
import { IGRPSwitch } from "../../input/switch.js"
import { IGRPRadioGroup } from "../../input/radio-group.js"
import { IGRPDatePickerSingle } from "../../input/date-picker/single.js"
import { IGRPMultiStepForm } from "../index.js"
import { IGRPMultiStepFormFooter, IGRPMultiStepFormNext, IGRPMultiStepFormSubmit } from "../footer.js"
import { IGRPMultiStepFormSteps } from "../steps.js"

// «Continuar» with errors calls `trigger(fields, { shouldFocus: true })`, which focuses through the
// ref the field registers. The wave-5 test only checked IGRPInputText; this checks every field type.
const options = [
  { value: "a", label: "Opção A" },
  { value: "b", label: "Opção B" },
]

const cases: { name: string; schema: z.ZodTypeAny; field: ReactNode; focused: () => HTMLElement }[] = [
  {
    name: "IGRPInputText",
    schema: z.string().min(1),
    field: <IGRPInputText name="f" label="Campo" />,
    focused: () => screen.getByRole("textbox"),
  },
  {
    name: "IGRPInputNumber",
    schema: z.number(),
    field: <IGRPInputNumber name="f" label="Campo" />,
    focused: () => screen.getByRole("spinbutton"),
  },
  {
    name: "IGRPTextarea",
    schema: z.string().min(1),
    field: <IGRPTextarea name="f" label="Campo" />,
    focused: () => screen.getByRole("textbox"),
  },
  {
    name: "IGRPSelect",
    schema: z.string().min(1),
    field: <IGRPSelect name="f" label="Campo" options={options} />,
    focused: () => screen.getByRole("combobox"),
  },
  {
    name: "IGRPCombobox",
    schema: z.string().min(1),
    field: <IGRPCombobox name="f" label="Campo" options={options} />,
    focused: () => screen.getByRole("combobox"),
  },
  {
    name: "IGRPMultiSelect",
    schema: z.array(z.string()).min(1),
    field: <IGRPMultiSelect name="f" label="Campo" options={options} />,
    focused: () => screen.getByRole("combobox"),
  },
  {
    name: "IGRPCheckbox",
    schema: z.literal(true),
    field: <IGRPCheckbox name="f" label="Campo" />,
    focused: () => screen.getByRole("checkbox"),
  },
  {
    name: "IGRPSwitch",
    schema: z.literal(true),
    field: <IGRPSwitch name="f" label="Campo" />,
    focused: () => screen.getByRole("switch"),
  },
  {
    name: "IGRPRadioGroup",
    schema: z.string().min(1),
    field: <IGRPRadioGroup name="f" label="Campo" options={options} />,
    focused: () => screen.getAllByRole("radio")[0]!,
  },
  {
    name: "IGRPDatePickerSingle",
    schema: z.date(),
    field: <IGRPDatePickerSingle name="f" label="Campo" />,
    focused: () => screen.getByRole("button", { name: /Campo/ }),
  },
]

describe("Next with errors focuses the first invalid field, for every field type", () => {
  it.each(cases)("$name", async ({ schema, field, focused }) => {
    render(
      <IGRPForm schema={z.object({ f: schema })} formRef={{ current: null }} onSubmit={() => {}}>
        <IGRPMultiStepForm
          steps={[
            { key: "a", title: "Ta", fields: ["f"], component: field },
            { key: "b", title: "Tb", fields: [], component: <p>b</p> },
          ]}
        >
          <IGRPMultiStepFormSteps />
          <IGRPMultiStepFormFooter>
            <IGRPMultiStepFormNext />
            <IGRPMultiStepFormSubmit />
          </IGRPMultiStepFormFooter>
        </IGRPMultiStepForm>
      </IGRPForm>
    )
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }))
    expect(focused()).toHaveFocus()
  })
})
