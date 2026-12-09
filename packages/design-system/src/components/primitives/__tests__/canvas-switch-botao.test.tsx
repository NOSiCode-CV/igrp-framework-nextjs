import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { Button } from "../button.js"
import { Switch } from "../switch.js"

// Canvas boards «Switch» and «Botão». jsdom computes no Tailwind, so the look is read from the classes.
describe("canvas · Switch", () => {
  const thumbOf = (el: HTMLElement) => el.querySelector<HTMLElement>("[data-slot=switch-thumb]")!

  it("default size: 36×20 track, 14 px thumb that moves 16 px", () => {
    render(<Switch aria-label="Notificações" />)
    const sw = screen.getByRole("switch")
    expect(sw).toHaveClass("data-[size=default]:h-5", "data-[size=default]:w-9", "data-[size=default]:px-0.5")
    expect(thumbOf(sw)).toHaveClass(
      "group-data-[size=default]/switch:size-3.5",
      "group-data-[size=default]/switch:data-checked:translate-x-4"
    )
  })

  it("off: muted track with an --input edge and an --input thumb, in both themes", () => {
    render(<Switch aria-label="Notificações" />)
    const sw = screen.getByRole("switch")
    expect(sw).toHaveClass("border-input", "data-unchecked:bg-muted", "data-unchecked:hover:border-foreground")
    expect(thumbOf(sw)).toHaveClass("data-unchecked:bg-input")
    expect(sw.className).not.toMatch(/data-unchecked:bg-input|dark:|shadow-xs/)
    expect(thumbOf(sw).className).not.toMatch(/dark:|bg-background/)
  })

  it("disabled: muted track and muted-foreground thumb, no opacity", () => {
    render(<Switch aria-label="Resumo" disabled />)
    const sw = screen.getByRole("switch")
    expect(sw).toHaveClass("data-disabled:bg-muted!", "data-disabled:border-transparent!")
    expect(thumbOf(sw)).toHaveClass("group-data-disabled/switch:bg-muted-foreground!")
    expect(sw.className).not.toMatch(/opacity-50/)
  })

  it("error: the border only, no halo (record 31)", () => {
    render(<Switch aria-label="Notificações" aria-invalid />)
    const sw = screen.getByRole("switch")
    expect(sw).toHaveClass("aria-invalid:border-destructive", "aria-invalid:outline-focus-ring-destructive")
    expect(sw.className).not.toMatch(/(?<!focus-)ring-destructive|aria-invalid:ring-3/)
  })

  it("44 px touch area below 768 px (record 46)", () => {
    render(<Switch aria-label="Notificações" />)
    expect(screen.getByRole("switch")).toHaveClass("max-md:after:-inset-y-3")
  })
})

describe("canvas · Botão", () => {
  it("sm: padding 12, gap 8, no tighter icon side", () => {
    render(<Button size="sm">Convidar</Button>)
    const button = screen.getByRole("button")
    expect(button).toHaveClass("min-h-8", "px-3", "gap-2")
    expect(button.className).not.toMatch(/px-2\.5|has-data-\[icon=inline-(start|end)\]:p[lr]-/)
  })

  it("lg: 44 px, padding 20, 16 px text", () => {
    render(<Button size="lg">Convidar</Button>)
    const button = screen.getByRole("button")
    expect(button).toHaveClass("min-h-11", "px-5", "gap-2", "text-base")
    expect(button.className).not.toMatch(/\bh-10\b|px-2\.5|\btext-sm\b/)
  })

  it("default size has padding 16 (decision of 30/11/2026)", () => {
    render(<Button>Guardar</Button>)
    expect(screen.getByRole("button")).toHaveClass("px-(--control-px)")
  })

  it("primary pressed: --primary-active fill", () => {
    render(<Button>Guardar</Button>)
    expect(screen.getByRole("button")).toHaveClass("active:bg-primary-active")
  })

  it("outline and ghost pressed: --muted-active fill", () => {
    render(
      <>
        <Button variant="outline">Exportar</Button>
        <Button variant="ghost">Limpar</Button>
      </>
    )
    for (const button of screen.getAllByRole("button")) expect(button).toHaveClass("active:bg-muted-active")
  })

  it("destructive pressed: the --destructive-solid-hover fill, never bg-destructive", () => {
    render(<Button variant="destructive">Eliminar</Button>)
    const button = screen.getByRole("button")
    expect(button).toHaveClass("active:bg-destructive-solid-hover")
    expect(button.className).not.toMatch(/active:bg-destructive(?!-solid)/)
  })

  it("link pressed: the hover underline", () => {
    render(<Button variant="link">Ver aplicações</Button>)
    expect(screen.getByRole("button")).toHaveClass(
      "active:decoration-current",
      "hover:decoration-2",
      "active:decoration-2"
    )
  })

  it("outline disabled drops its --input edge", () => {
    render(
      <Button variant="outline" disabled>
        Exportar
      </Button>
    )
    expect(screen.getByRole("button")).toHaveClass("disabled:border-transparent")
  })
})
