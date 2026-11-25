import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPBrandLockup, IGRPEntitySwitcher, type IGRPEntity } from "../brand.js"

// Canvas «Horizon DS v3 · Identidade», board «Marca e lockup»; «Horizon Templates v3», IGRPAppShell (troca de entidade).

describe("IGRPBrandLockup", () => {
  it("shows the app name next to a decorative 28 × 16 symbol, without the wordmark", () => {
    const { container } = render(<IGRPBrandLockup appName="Centro de Aplicações" />)
    expect(screen.getByText("Centro de Aplicações")).toBeInTheDocument()
    const svg = container.querySelector("svg")!
    expect(svg).toHaveAttribute("aria-hidden", "true")
    expect(svg).toHaveAttribute("viewBox", "0 0 28 16")
    expect(screen.queryByText("Horizon")).toBeNull()
  })

  it("shows «Horizon» only with showWordmark", () => {
    render(<IGRPBrandLockup appName="Centro de Aplicações" showWordmark />)
    expect(screen.getByText("Horizon")).toBeInTheDocument()
  })

  it("adds the entity emblem, name and unit after the app name", () => {
    const { container } = render(
      <IGRPBrandLockup
        appName="Centro de Aplicações"
        entity={{ name: "Entidade A", unit: "Serviço ou direção", emblem: "/emblema.png" }}
      />
    )
    expect(screen.getByText("Entidade A")).toBeInTheDocument()
    expect(screen.getByText("Serviço ou direção")).toBeInTheDocument()
    expect(container.querySelector('img[src="/emblema.png"]')).toHaveAttribute("alt", "")
  })

  it("shows only the entity name when there is no emblem, never a monogram", () => {
    const { container } = render(<IGRPBrandLockup appName="Centro de Aplicações" entity={{ name: "Entidade A" }} />)
    expect(screen.getByText("Entidade A")).toBeInTheDocument()
    expect(screen.queryByText("EA")).toBeNull()
    expect(container.querySelector("img")).toBeNull()
  })

  it("links to home with the app name as accessible name", () => {
    render(<IGRPBrandLockup appName="Centro de Aplicações" href="/" />)
    expect(screen.getByRole("link", { name: "Centro de Aplicações" })).toHaveAttribute("href", "/")
  })
})

const ENTITIES: IGRPEntity[] = [
  { id: "nosi", name: "NOSi", shortName: "NO" },
  { id: "dne", name: "Direção Nacional de Educação" },
  { id: "cmp", name: "Câmara Municipal da Praia", emblem: "/cmp.png" },
]

describe("IGRPEntitySwitcher", () => {
  it("with one entity shows the name and caption, no button", () => {
    render(<IGRPEntitySwitcher entities={[ENTITIES[0]!]} currentId="nosi" />)
    expect(screen.getByText("NOSi")).toBeInTheDocument()
    expect(screen.getByText("Entidade")).toBeInTheDocument()
    expect(screen.getByText("NO")).toBeInTheDocument()
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("with several opens a menu, marks the current one and reports the choice", async () => {
    const user = userEvent.setup()
    const onEntityChange = vi.fn()
    render(<IGRPEntitySwitcher entities={ENTITIES} currentId="nosi" onEntityChange={onEntityChange} />)
    const trigger = screen.getByRole("button", { name: "Trocar de entidade" })
    expect(trigger).toHaveAccessibleDescription("NOSi")
    await user.click(trigger)
    const items = screen.getAllByRole("menuitem")
    expect(items).toHaveLength(3)
    expect(items[0]).toHaveTextContent("atual")
    expect(items[1]).toHaveTextContent("DE") // igrpGetInitials: first and last word
    expect(items[1]).not.toHaveTextContent("atual")
    await user.click(items[1]!)
    expect(onEntityChange).toHaveBeenCalledWith("dne")
  })

  it("uses the emblem instead of the badge when there is one", () => {
    const { container } = render(<IGRPEntitySwitcher entities={[ENTITIES[2]!]} currentId="cmp" />)
    expect(container.querySelector('img[src="/cmp.png"]')).toHaveAttribute("alt", "")
    expect(screen.queryByText("CP")).toBeNull()
  })

  it("collapsed shows only the badge and keeps the name for screen readers", () => {
    render(<IGRPEntitySwitcher entities={ENTITIES} currentId="nosi" collapsed label="Mudar" />)
    const trigger = screen.getByRole("button", { name: "Mudar" })
    expect(trigger).toHaveAccessibleDescription("NOSi")
    expect(screen.getByText("NOSi")).toHaveClass("sr-only")
    expect(screen.queryByText("Entidade")).toBeNull()
  })
})
