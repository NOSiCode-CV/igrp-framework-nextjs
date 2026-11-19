/**
 * The checkbox's partial state (DS v4, ticket 05): announced as "mixed",
 * kept by the form binding, and driven by a group parent.
 */
import { describe, expect, it } from "vitest"
import { useState, type ReactNode } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useForm, useWatch, type FieldValues } from "react-hook-form"

import { Form } from "../../primitives/form.js"
import { IGRPCheckbox } from "../input/checkbox.js"
import { igrpCheckboxParentState } from "../../../lib/checkbox-group.js"

function Harness({ children, defaultValues }: { children: ReactNode; defaultValues: FieldValues }) {
  const form = useForm<FieldValues>({ defaultValues })
  const values = useWatch({ control: form.control })
  return (
    <Form {...form}>
      <form>
        {children}
        <output data-testid="values">{JSON.stringify(values)}</output>
      </form>
    </Form>
  )
}

const formValues = () => JSON.parse(screen.getByTestId("values").textContent || "{}")

describe("IGRPCheckbox partial state", () => {
  it("is announced as mixed, with its label as the name", () => {
    render(<IGRPCheckbox name="all" label="Todos os perfis" checked="indeterminate" />)

    expect(screen.getByRole("checkbox", { name: "Todos os perfis" })).toHaveAttribute("aria-checked", "mixed")
  })

  it("keeps the partial state when bound to a form, until the user clicks it", async () => {
    render(
      <Harness defaultValues={{ all: "indeterminate" }}>
        <IGRPCheckbox name="all" label="Todos os perfis" />
      </Harness>
    )
    const box = screen.getByRole("checkbox", { name: "Todos os perfis" })

    expect(box).toHaveAttribute("aria-checked", "mixed")
    expect(formValues().all).toBe("indeterminate")

    await userEvent.click(box)

    expect(box).toHaveAttribute("aria-checked", "true")
    expect(formValues().all).toBe(true)
  })
})

describe("igrpCheckboxParentState", () => {
  it.each([
    [[true, true], true],
    [[false, false], false],
    [[true, false], "indeterminate"],
    [[], false],
  ] as const)("%j → %s", (children, expected) => {
    expect(igrpCheckboxParentState(children)).toBe(expected)
  })
})

describe("Checkbox group parent", () => {
  const PROFILES = ["Gestor", "Auditor", "Leitor"]

  function Group() {
    const [checked, setChecked] = useState([true, false, false])
    return (
      <fieldset>
        <IGRPCheckbox
          name="all"
          label="Todos os perfis"
          checked={igrpCheckboxParentState(checked)}
          onCheckedChange={(value) => setChecked(checked.map(() => value === true))}
        />
        {PROFILES.map((profile, i) => (
          <IGRPCheckbox
            key={profile}
            name={profile}
            label={profile}
            checked={checked[i]}
            onCheckedChange={(value) => setChecked(checked.map((c, j) => (j === i ? value === true : c)))}
          />
        ))}
      </fieldset>
    )
  }

  const parent = () => screen.getByRole("checkbox", { name: "Todos os perfis" })
  const children = () => PROFILES.map((name) => screen.getByRole("checkbox", { name }))

  it("goes partial → all checked → all unchecked, keeping focus on the parent", async () => {
    render(<Group />)
    expect(parent()).toHaveAttribute("aria-checked", "mixed")

    await userEvent.click(parent())
    expect(parent()).toHaveAttribute("aria-checked", "true")
    for (const child of children()) expect(child).toBeChecked()
    expect(parent()).toHaveFocus()

    await userEvent.keyboard(" ")
    expect(parent()).toHaveAttribute("aria-checked", "false")
    for (const child of children()) expect(child).not.toBeChecked()
  })

  it("follows its children", async () => {
    render(<Group />)

    await userEvent.click(children()[0]!)
    expect(parent()).toHaveAttribute("aria-checked", "false")

    await userEvent.click(children()[2]!)
    expect(parent()).toHaveAttribute("aria-checked", "mixed")
  })
})
