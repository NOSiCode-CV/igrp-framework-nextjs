import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPTagInput, type IGRPTagInputProps } from "../tag-input.js"

function Controlled({
  initial = [],
  onValueChange = () => {},
  ...props
}: Partial<IGRPTagInputProps> & { initial?: string[] }) {
  const [value, setValue] = useState(initial)
  return (
    <IGRPTagInput
      label="Âmbitos"
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next)
        onValueChange(next)
      }}
    />
  )
}

const input = () => screen.getByRole("textbox", { name: /^Âmbitos/ })
const tags = () => screen.queryAllByRole("listitem").map((li) => li.textContent?.trim())

describe("IGRPTagInput", () => {
  it("labels the text input and shows the placeholder", () => {
    render(<Controlled />)
    expect(input()).toHaveAttribute("placeholder", "Adicionar…")
  })

  it("adds the trimmed text on Enter and on comma", async () => {
    const onValueChange = vi.fn()
    render(<Controlled onValueChange={onValueChange} />)
    await userEvent.type(input(), "  igrp.api.read {Enter}")
    expect(onValueChange).toHaveBeenLastCalledWith(["igrp.api.read"])
    await userEvent.type(input(), "igrp.api.write,")
    expect(onValueChange).toHaveBeenLastCalledWith(["igrp.api.read", "igrp.api.write"])
    expect(input()).toHaveValue("")
    expect(tags()).toEqual(["igrp.api.read", "igrp.api.write"])
  })

  it("ignores empty text", async () => {
    const onValueChange = vi.fn()
    render(<Controlled onValueChange={onValueChange} />)
    await userEvent.type(input(), "   {Enter}")
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("does not add a duplicate and says so in the field message", async () => {
    const onValueChange = vi.fn()
    render(<Controlled initial={["igrp.api.read"]} onValueChange={onValueChange} />)
    await userEvent.type(input(), "igrp.api.read{Enter}")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input()).toHaveAccessibleDescription("«igrp.api.read» já está na lista.")
    expect(input()).toHaveAttribute("aria-invalid", "true")
    await userEvent.type(input(), "x")
    expect(input()).not.toHaveAttribute("aria-invalid", "true")
  })

  it("blocks the add with the message validate returns", async () => {
    const onValueChange = vi.fn()
    render(
      <Controlled
        onValueChange={onValueChange}
        validate={(text) => (text.includes(" ") ? "Sem espaços." : undefined)}
      />
    )
    await userEvent.type(input(), "a b{Enter}")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input()).toHaveAccessibleDescription("Sem espaços.")
  })

  it("removes the last tag with Backspace in the empty input", async () => {
    render(<Controlled initial={["a", "b"]} />)
    await userEvent.click(input())
    await userEvent.keyboard("{Backspace}")
    expect(tags()).toEqual(["a"])
    await userEvent.type(input(), "c{Backspace}")
    expect(tags()).toEqual(["a"])
  })

  it("moves focus to the next tag's remove button, or to the input after the last", async () => {
    render(<Controlled initial={["a", "b"]} />)
    await userEvent.click(screen.getByRole("button", { name: "Remover a" }))
    expect(tags()).toEqual(["b"])
    expect(screen.getByRole("button", { name: "Remover b" })).toHaveFocus()
    await userEvent.click(screen.getByRole("button", { name: "Remover b" }))
    expect(tags()).toEqual([])
    expect(input()).toHaveFocus()
  })

  it("announces adds and removes politely", async () => {
    render(<Controlled />)
    const status = screen.getByRole("status")
    await userEvent.type(input(), "a{Enter}")
    expect(status).toHaveTextContent("a adicionado")
    await userEvent.click(screen.getByRole("button", { name: "Remover a" }))
    expect(status).toHaveTextContent("a removido")
  })

  it("wires error, helper text and required to the input", () => {
    const { rerender } = render(
      <IGRPTagInput label="Âmbitos" value={[]} onValueChange={() => {}} helperText="Um por âmbito." required />
    )
    expect(input()).toHaveAccessibleDescription("Um por âmbito.")
    expect(input()).toBeRequired()
    rerender(<IGRPTagInput label="Âmbitos" value={[]} onValueChange={() => {}} error="Obrigatório." />)
    expect(input()).toHaveAttribute("aria-invalid", "true")
    expect(input()).toHaveAccessibleDescription("Obrigatório.")
  })

  it("stops adding at maxTags and says why", async () => {
    const onValueChange = vi.fn()
    render(<Controlled initial={["a"]} maxTags={1} onValueChange={onValueChange} />)
    await userEvent.type(input(), "b{Enter}")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByText("Pode adicionar até 1.")).toBeInTheDocument()
  })

  it("is disabled as a whole", () => {
    render(<IGRPTagInput label="Âmbitos" value={["a"]} onValueChange={() => {}} disabled />)
    expect(input()).toBeDisabled()
    expect(screen.getByRole("button", { name: "Remover a" })).toBeDisabled()
  })
})
