import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IGRPBrandLockup, IGRPEntitySwitcher } from "../brand.js"
import { IGRPEmptyState } from "../feedback-states.js"
import { IGRPPageHeader } from "../page-header/index.js"
import { IGRPTabs } from "../tabs.js"

// Canvas boards «Marca e lockup» and «Horizonte e formatos locais» (audit of the «Especificação» page, record 64).
describe("Marca e lockup", () => {
  it("the horizon line is 3 px with round ends", () => {
    const { container } = render(<IGRPBrandLockup appName="Centro de Aplicações" />)
    const rect = container.querySelector("svg rect")!
    expect(rect).toHaveAttribute("y", "13")
    expect(rect).toHaveAttribute("height", "3")
    expect(rect).toHaveAttribute("rx", "1.5")
  })

  it("app name 15 px bold, 14 px apart; wordmark bold at -0.01em; entity name 13 px semibold", () => {
    render(<IGRPBrandLockup appName="Centro de Aplicações" showWordmark entity={{ name: "Entidade A" }} />)
    const app = screen.getByText("Centro de Aplicações")
    expect(app).toHaveClass("text-[15px]", "font-bold")
    expect(app.parentElement).toHaveClass("gap-3.5")
    expect(screen.getByText("Horizon")).toHaveClass("font-bold", "tracking-[-0.01em]")
    expect(screen.getByText("Entidade A")).toHaveClass("text-[13px]", "font-semibold")
  })

  it("an entity without emblem gets a dashed monogram, never an accent square", () => {
    render(<IGRPEntitySwitcher entities={[{ id: "nosi", name: "NOSi", shortName: "NO" }]} currentId="nosi" />)
    const monogram = screen.getByText("NO")
    expect(monogram).toHaveClass("border", "border-dashed", "border-input", "text-muted-foreground")
    expect(monogram).not.toHaveClass("bg-primary")
  })

  it.each(["first-time", "no-data"] as const)("empty state %s shows the horizon motif, not an icon", (kind) => {
    const { container } = render(<IGRPEmptyState kind={kind} title="Ainda não há utilizadores" />)
    const motif = container.querySelector("[data-slot=empty-horizon]")!
    expect(motif).toHaveAttribute("aria-hidden", "true")
    expect(motif).toHaveAttribute("viewBox", "0 0 72 28")
    expect(motif.querySelector("path")).toHaveClass("fill-brand-sun")
    expect(motif.querySelector("rect")).toHaveClass("fill-border")
    expect(container.querySelector("[data-slot=empty-icon]")).toBeNull()
  })

  it("no-results keeps its icon", () => {
    const { container } = render(<IGRPEmptyState kind="no-results" title="Nada encontrado" />)
    expect(container.querySelector("[data-slot=empty-horizon]")).toBeNull()
    expect(container.querySelector("[data-slot=empty-icon] svg")).not.toBeNull()
  })

  it("the empty frame: dashed --border, radius 12, card, status, text up to 40ch", () => {
    render(<IGRPEmptyState title="Ainda não há utilizadores" description="Convide a primeira pessoa." />)
    const frame = screen.getByRole("status")
    expect(frame).toHaveClass("border", "border-dashed", "border-border", "rounded-surface", "bg-card")
    expect(screen.getByText("Convide a primeira pessoa.")).toHaveClass("max-w-[40ch]")
  })
})

describe("Horizonte", () => {
  it("the page header sits on a --border line with a 2 × 64 px stroke under the title", () => {
    const { container } = render(<IGRPPageHeader title="Utilizadores" />)
    const header = container.firstElementChild as HTMLElement
    expect(header).toHaveClass("border-b", "border-border", "relative")
    const stroke = header.querySelector("[data-slot=page-header-horizon]")!
    expect(stroke).toHaveAttribute("aria-hidden", "true")
    expect(stroke).toHaveClass("h-0.5", "w-16", "rounded-[2px]", "bg-active-bar")
  })

  it("the page title is 24 px", () => {
    const { container } = render(<IGRPPageHeader title="Utilizadores" />)
    expect((container.firstElementChild as HTMLElement).innerHTML).toContain("[&amp;_:is(h1,h2,h3,h4,h5,h6)]:text-2xl")
  })

  it("tabs are underlined by default: 40 px, padding 12, 500 at rest, 600 selected, indicator inset 8", () => {
    render(
      <IGRPTabs
        items={[
          { value: "p", label: "Perfis", content: "a" },
          { value: "s", label: "Sessões", content: "b" },
        ]}
      />
    )
    expect(screen.getByRole("tablist")).toHaveAttribute("data-variant", "line")
    const tab = screen.getByRole("tab", { name: "Perfis" })
    expect(tab).toHaveClass(
      "h-10",
      "px-3",
      "font-medium",
      "data-active:font-semibold",
      "group-data-horizontal/tabs:after:inset-x-2",
      "after:rounded-[2px]"
    )
  })
})
