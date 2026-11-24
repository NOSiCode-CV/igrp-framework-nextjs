import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPCount, IGRPTag } from "../tag.js"

describe("IGRPCount", () => {
  it("shows the number with tabular figures", () => {
    const { container } = render(<IGRPCount value={42} />)
    expect(container.firstChild).toHaveTextContent("42")
    expect(container.firstChild).toHaveClass("tabular-nums", "min-w-5")
  })

  it("renders nothing at zero or while the value is unknown", () => {
    const { container, rerender } = render(<IGRPCount value={0} />)
    expect(container).toBeEmptyDOMElement()
    rerender(<IGRPCount value={undefined} />)
    expect(container).toBeEmptyDOMElement()
  })

  it("caps the number above max", () => {
    const { container, rerender } = render(<IGRPCount value={150} />)
    expect(container.firstChild).toHaveTextContent("99+")
    rerender(<IGRPCount value={10} max={9} />)
    expect(container.firstChild).toHaveTextContent("9+")
    rerender(<IGRPCount value={99} />)
    expect(container.firstChild).toHaveTextContent(/^99$/)
  })

  it("is neutral by default and accent on request", () => {
    const { container, rerender } = render(<IGRPCount value={3} />)
    expect(container.firstChild).toHaveAttribute("data-tone", "neutral")
    rerender(<IGRPCount value={3} tone="accent" />)
    expect(container.firstChild).toHaveAttribute("data-tone", "accent")
  })

  it("reads number and label together when a label is given", () => {
    const { container } = render(<IGRPCount value={12} label="notificações" />)
    expect(container.firstChild).toHaveTextContent("12 notificações")
    expect(screen.getByText("notificações")).toHaveClass("sr-only")
  })
})

describe("IGRPTag", () => {
  it("shows its value without a remove button by default", () => {
    render(<IGRPTag>Gestor</IGRPTag>)
    expect(screen.getByText("Gestor")).toBeInTheDocument()
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("has a remove button named «Remover {value}»", async () => {
    const onRemove = vi.fn()
    render(<IGRPTag onRemove={onRemove}>Gestor</IGRPTag>)
    await userEvent.click(screen.getByRole("button", { name: "Remover Gestor" }))
    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  it("takes a custom remove label", () => {
    render(
      <IGRPTag onRemove={() => {}} removeLabel="Tirar gestor">
        Gestor
      </IGRPTag>
    )
    expect(screen.getByRole("button", { name: "Tirar gestor" })).toBeInTheDocument()
  })

  it("cannot be removed while disabled", () => {
    render(
      <IGRPTag onRemove={() => {}} disabled>
        Gestor
      </IGRPTag>
    )
    expect(screen.getByRole("button", { name: "Remover Gestor" })).toBeDisabled()
  })

  it("grows with its text: min-height, never a fixed height", () => {
    const { container } = render(<IGRPTag>Administrador de entidade</IGRPTag>)
    const tag = container.firstChild as HTMLElement
    expect(tag.className).toMatch(/min-h-/)
    expect(tag.className).not.toMatch(/(^|\s)h-\d/)
  })
})
