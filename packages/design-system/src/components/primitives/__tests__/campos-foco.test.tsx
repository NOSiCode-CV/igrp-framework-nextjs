import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { useForm } from "react-hook-form"

import { Command, CommandInput } from "../command.js"
import { Field, FieldDescription, FieldError, FieldLabel } from "../field.js"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../form.js"
import { Input } from "../input.js"
import { InputGroup, InputGroupInput } from "../input-group.js"
import { Label } from "../label.js"
import { Menubar } from "../menubar.js"
import { NativeSelect } from "../native-select.js"
import { RadioGroup, RadioGroupItem } from "../radio-group.js"
import { Select, SelectTrigger, SelectValue } from "../select.js"
import { Textarea } from "../textarea.js"

// Record 62: boards «Campo», «Foco» and «Controlos». jsdom computes no Tailwind, so the look is read from classes.

const ERROR_RING = "aria-invalid:outline-focus-ring-destructive"
const HOVER = "hover:not-disabled:not-aria-disabled:not-aria-invalid:border-foreground"

function renderSelect(props: React.ComponentProps<typeof SelectTrigger> = {}) {
  render(
    <Select>
      <SelectTrigger aria-label="Estado" {...props}>
        <SelectValue />
      </SelectTrigger>
    </Select>
  )
  return screen.getByRole("combobox", { name: "Estado" })
}

describe("focus ring on an invalid control is --focus-ring-destructive", () => {
  it("declares the token in both themes and maps it for Tailwind", () => {
    const css = readFileSync(resolve(process.cwd(), "src/tokens.css"), "utf8")
    expect(css.match(/--focus-ring-destructive: var\(--destructive\);/g)).toHaveLength(2)
    expect(css).toContain("--color-focus-ring-destructive: var(--focus-ring-destructive);")
  })

  it.each([
    ["Input", () => (render(<Input aria-label="c" />), screen.getByRole("textbox"))],
    ["Textarea", () => (render(<Textarea aria-label="c" />), screen.getByRole("textbox"))],
    ["SelectTrigger", () => renderSelect()],
    ["NativeSelect", () => (render(<NativeSelect aria-label="c" />), screen.getByRole("combobox"))],
    [
      "RadioGroupItem",
      () => (
        render(
          <RadioGroup aria-label="g">
            <RadioGroupItem value="a" aria-label="a" />
          </RadioGroup>
        ),
        screen.getByRole("radio")
      ),
    ],
  ])("%s", (_, get) => {
    const el = get()
    expect(el).toHaveClass(ERROR_RING)
    expect(el.className).not.toMatch(/aria-invalid:outline-destructive/)
  })

  it("InputGroup turns its ring destructive when a child is invalid", () => {
    render(
      <InputGroup data-testid="group">
        <InputGroupInput aria-label="c" aria-invalid />
      </InputGroup>
    )
    expect(screen.getByTestId("group")).toHaveClass(
      "has-[[data-slot][aria-invalid=true]]:border-destructive",
      "has-[[data-slot][aria-invalid=true]]:outline-focus-ring-destructive"
    )
  })
})

describe("menubar", () => {
  it("has no shadow on its root", () => {
    render(<Menubar data-testid="bar" />)
    expect(screen.getByTestId("bar").className).not.toMatch(/shadow/)
  })
})

describe("label stays foreground on error", () => {
  it("Field with data-invalid does not paint its content red", () => {
    render(
      <Field data-testid="f" data-invalid>
        <FieldLabel>Nome</FieldLabel>
      </Field>
    )
    const field = screen.getByTestId("f")
    expect(field).toHaveAttribute("data-invalid", "true")
    expect(field.className).not.toMatch(/text-destructive/)
  })

  it("FormLabel keeps data-error but no destructive colour", () => {
    function Harness() {
      const form = useForm({ defaultValues: { nome: "" }, errors: { nome: { type: "x", message: "Indique o nome." } } })
      return (
        <Form {...form}>
          <FormField
            control={form.control}
            name="nome"
            render={({ field }) => (
              <FormItem data-testid="item">
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <input {...field} />
                </FormControl>
                <FormDescription>Ajuda</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </Form>
      )
    }
    render(<Harness />)
    const label = screen.getByText("Nome")
    expect(label).toHaveAttribute("data-error", "true")
    expect(label.className).not.toMatch(/text-destructive/)
    // Help and error: 13 px, line-height 1.4.
    expect(screen.getByText("Ajuda")).toHaveClass("text-[13px]", "leading-[1.4]")
    expect(screen.getByRole("alert")).toHaveClass("text-[13px]", "leading-[1.4]")
    // 6 px between label, control and help.
    expect(screen.getByTestId("item")).toHaveClass("gap-1.5")
  })
})

describe("help and error text", () => {
  it("FieldDescription and FieldError are 13 px with line-height 1.4", () => {
    render(
      <Field data-testid="f">
        <FieldDescription>Ajuda</FieldDescription>
        <FieldError>Erro</FieldError>
      </Field>
    )
    expect(screen.getByText("Ajuda")).toHaveClass("text-[13px]", "leading-[1.4]")
    expect(screen.getByRole("alert")).toHaveClass("text-[13px]", "leading-[1.4]")
    expect(screen.getByTestId("f")).toHaveClass("gap-1.5")
  })
})

describe("disabled", () => {
  it("a label inside a disabled field turns muted", () => {
    render(<Label>Nome</Label>)
    expect(screen.getByText("Nome")).toHaveClass("in-data-[disabled=true]:text-muted-foreground")
  })

  it("select trigger and radio use the muted fill and --border, never opacity", () => {
    const trigger = renderSelect({ disabled: true })
    render(
      <RadioGroup aria-label="g" disabled>
        <RadioGroupItem value="a" aria-label="a" />
      </RadioGroup>
    )
    for (const el of [trigger, screen.getByRole("radio")]) {
      expect(el.className).not.toMatch(/opacity-50/)
      expect(el).toHaveClass("disabled:bg-muted", "disabled:text-muted-foreground", "disabled:border-border")
    }
  })

  it("Input and Textarea take the --border edge", () => {
    render(<Input aria-label="i" disabled />)
    render(<Textarea aria-label="t" disabled />)
    for (const el of screen.getAllByRole("textbox")) {
      expect(el).toHaveClass("disabled:border-border", "aria-disabled:border-border")
    }
  })
})

describe("hover border is --foreground", () => {
  it.each([
    ["Input", () => (render(<Input aria-label="c" />), screen.getByRole("textbox"))],
    ["Textarea", () => (render(<Textarea aria-label="c" />), screen.getByRole("textbox"))],
    ["SelectTrigger", () => renderSelect()],
    ["NativeSelect", () => (render(<NativeSelect aria-label="c" />), screen.getByRole("combobox"))],
  ])("%s", (_, get) => {
    expect(get()).toHaveClass(HOVER)
  })

  it("InputGroup, unless a child is disabled or invalid", () => {
    render(<InputGroup data-testid="group" />)
    expect(screen.getByTestId("group")).toHaveClass("hover:not-has-[:disabled,[aria-invalid=true]]:border-foreground")
  })
})

describe("field text is 16 px below 768 px", () => {
  it.each([
    ["SelectTrigger", () => renderSelect()],
    ["NativeSelect", () => (render(<NativeSelect aria-label="c" />), screen.getByRole("combobox"))],
    [
      "CommandInput",
      () => (
        render(
          <Command>
            <CommandInput aria-label="Procurar" />
          </Command>
        ),
        screen.getByRole("combobox")
      ),
    ],
  ])("%s", (_, get) => {
    const el = get()
    expect(el).toHaveClass("text-base", "md:text-sm")
  })
})
