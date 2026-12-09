import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPTabs, type IGRPTabItem } from "../tabs.js"

// A plain anchor that stops the jsdom navigation, as Next's client router would.
vi.mock("next/link", async () => {
  const { createElement } = await import("react")
  return {
    default: ({ onClick, ...props }: React.ComponentProps<"a">) =>
      createElement("a", {
        ...props,
        onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
          onClick?.(e)
          e.preventDefault()
        },
      }),
  }
})

const items: IGRPTabItem[] = [
  { value: "dados", label: "Dados", href: "/u/1/dados", content: <p>dados panel</p> },
  { value: "perfis", label: "Perfis", href: "/u/1/perfis", badge: 4, content: <p>perfis panel</p> },
  { value: "sessoes", label: "Sessões", href: "/u/1/sessoes", content: <p>sessoes panel</p> },
  { value: "auditoria", label: "Auditoria", href: "/u/1/auditoria", content: <p>auditoria panel</p> },
]

describe('IGRPTabs as="nav"', () => {
  it("renders a nav of links, the current one with aria-current and no tab roles", () => {
    render(<IGRPTabs as="nav" aria-label="Secções" items={items} value="perfis" />)

    const nav = screen.getByRole("navigation", { name: "Secções" })
    const links = within(nav).getAllByRole("link")
    expect(links).toHaveLength(4)
    expect(links[0]).toHaveAttribute("href", "/u/1/dados")
    expect(screen.getByRole("link", { name: /Perfis/ })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Dados" })).not.toHaveAttribute("aria-current")
    expect(screen.queryByRole("tab")).toBeNull()
    expect(screen.queryByRole("tablist")).toBeNull()
  })

  it("makes every link a Tab stop", async () => {
    render(<IGRPTabs as="nav" items={items} value="dados" />)
    await userEvent.tab()
    expect(screen.getByRole("link", { name: "Dados" })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole("link", { name: /Perfis/ })).toHaveFocus()
  })

  it("shows the current item's content", () => {
    render(<IGRPTabs as="nav" items={items} value="sessoes" />)
    expect(screen.getByText("sessoes panel")).toBeInTheDocument()
    expect(screen.queryByText("dados panel")).toBeNull()
  })

  it("renders a numeric badge as a count", () => {
    render(<IGRPTabs as="nav" items={items} value="dados" />)
    expect(screen.getByRole("link", { name: /Perfis/ })).toHaveTextContent("4")
  })

  it('moves items past maxVisible into a "Mais secções" menu', async () => {
    render(<IGRPTabs as="nav" overflow="menu" maxVisible={2} items={items} value="dados" />)

    expect(screen.getAllByRole("link")).toHaveLength(2)
    const more = screen.getByRole("button", { name: "Mais secções" })

    await userEvent.click(more)
    const menuItems = screen.getAllByRole("menuitem")
    expect(menuItems.map((m) => m.textContent)).toEqual(["Sessões", "Auditoria"])
    expect(menuItems[0]).toHaveAttribute("href", "/u/1/sessoes")

    await userEvent.keyboard("{Escape}")
    expect(screen.queryByRole("menu")).toBeNull()
    expect(more).toHaveFocus()
  })

  it("marks the current item inside the overflow menu", async () => {
    render(<IGRPTabs as="nav" overflow="menu" maxVisible={2} items={items} value="auditoria" />)
    await userEvent.click(screen.getByRole("button", { name: "Mais secções" }))
    expect(screen.getByRole("menuitem", { name: "Auditoria" })).toHaveAttribute("aria-current", "page")
  })

  it('ignores overflow="menu" without as="nav"', () => {
    render(<IGRPTabs overflow="menu" maxVisible={2} items={items} />)
    expect(screen.getAllByRole("tab")).toHaveLength(4)
    expect(screen.queryByRole("button", { name: "Mais secções" })).toBeNull()
  })
})

describe('IGRPTabs as="nav" pending panel', () => {
  it("selects the clicked item and shows a loading panel until the route arrives", async () => {
    const { rerender } = render(<IGRPTabs as="nav" items={items} value="dados" />)
    const perfis = screen.getByRole("link", { name: /Perfis/ })
    const dados = screen.getByRole("link", { name: "Dados" })

    fireEvent.click(perfis)
    expect(perfis).toHaveAttribute("data-selected")
    expect(dados).not.toHaveAttribute("data-selected")
    // The real page keeps aria-current until the route changes.
    expect(dados).toHaveAttribute("aria-current", "page")
    expect(screen.queryByText("dados panel")).toBeNull()
    expect(await screen.findByText("A carregar Perfis…")).toBeInTheDocument()

    // A second click is never blocked: it replaces the pending one.
    fireEvent.click(screen.getByRole("link", { name: "Sessões" }))
    expect(screen.getByRole("link", { name: "Sessões" })).toHaveAttribute("data-selected")
    expect(perfis).not.toHaveAttribute("data-selected")

    rerender(<IGRPTabs as="nav" items={items} value="sessoes" />)
    expect(screen.getByText("sessoes panel")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Sessões" })).toHaveAttribute("aria-current", "page")
  })

  it("forgets the clicked item once the route arrives, so Back does not bring it back", () => {
    const { rerender } = render(<IGRPTabs as="nav" items={items} value="dados" />)
    fireEvent.click(screen.getByRole("link", { name: /Perfis/ }))
    rerender(<IGRPTabs as="nav" items={items} value="perfis" />)
    // Back: the route returns to where the click started.
    rerender(<IGRPTabs as="nav" items={items} value="dados" />)

    expect(screen.getByRole("link", { name: /Perfis/ })).not.toHaveAttribute("data-selected")
    expect(screen.getByRole("link", { name: "Dados" })).toHaveAttribute("data-selected")
    expect(screen.getByText("dados panel")).toBeInTheDocument()
    expect(screen.queryByText("A carregar Perfis…")).toBeNull()
  })

  it("keeps focus on the activated link when the route arrives", () => {
    const { rerender } = render(<IGRPTabs as="nav" items={items} value="dados" />)
    const perfis = screen.getByRole("link", { name: /Perfis/ })
    perfis.focus()
    fireEvent.click(perfis)
    rerender(<IGRPTabs as="nav" items={items} value="perfis" />)
    expect(screen.getByRole("link", { name: /Perfis/ })).toHaveFocus()
  })

  it("ignores modifier clicks, which open a new tab", () => {
    render(<IGRPTabs as="nav" items={items} value="dados" />)
    fireEvent.click(screen.getByRole("link", { name: /Perfis/ }), { ctrlKey: true })
    expect(screen.getByRole("link", { name: /Perfis/ })).not.toHaveAttribute("data-selected")
    expect(screen.getByText("dados panel")).toBeInTheDocument()
  })

  it("names a non-text label by ariaLabel", async () => {
    const iconItems: IGRPTabItem[] = [
      items[0]!,
      { value: "cfg", label: <b>x</b>, ariaLabel: "Configuração", href: "/cfg", content: null },
    ]
    render(<IGRPTabs as="nav" items={iconItems} value="dados" />)
    fireEvent.click(screen.getByRole("link", { name: "Configuração" }))
    expect(await screen.findByText("A carregar Configuração…")).toBeInTheDocument()
  })
})

describe('IGRPTabs as="nav" measured overflow', () => {
  const widths: Record<string, number> = { Dados: 100, Perfis: 100, Sessões: 100, Auditoria: 100, "Mais secções": 80 }
  let barWidth = 0
  const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth")

  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
      configurable: true,
      get(this: HTMLElement) {
        if (this.tagName === "NAV") return barWidth
        return this.closest("[data-measure]") ? (widths[this.textContent?.replace(/\d+$/, "") ?? ""] ?? 0) : 0
      },
    })
  })
  afterEach(() => {
    if (original) Object.defineProperty(HTMLElement.prototype, "offsetWidth", original)
  })

  const barLinks = () =>
    within(screen.getByRole("navigation"))
      .getAllByRole("link")
      .map((l) => l.textContent?.replace(/\d+$/, ""))

  it("shows as many items as fit, minus the menu button", () => {
    barWidth = 300 // 2 × 100 + 80 fits; 3 × 100 + 80 does not
    render(<IGRPTabs as="nav" overflow="menu" items={items} value="dados" />)
    expect(barLinks()).toEqual(["Dados", "Perfis"])
    expect(screen.getByRole("button", { name: "Mais secções" })).toBeInTheDocument()
  })

  it("shows every item without a menu when all fit", () => {
    barWidth = 400
    render(<IGRPTabs as="nav" overflow="menu" items={items} value="dados" />)
    expect(barLinks()).toEqual(["Dados", "Perfis", "Sessões", "Auditoria"])
    expect(screen.queryByRole("button", { name: "Mais secções" })).toBeNull()
  })

  it("keeps maxVisible as an upper bound", () => {
    barWidth = 400
    render(<IGRPTabs as="nav" overflow="menu" maxVisible={1} items={items} value="dados" />)
    expect(barLinks()).toEqual(["Dados"])
  })

  it("swaps the current item into the last visible slot", async () => {
    barWidth = 300
    render(<IGRPTabs as="nav" overflow="menu" items={items} value="auditoria" />)
    expect(barLinks()).toEqual(["Dados", "Auditoria"])
    expect(screen.getByRole("link", { name: "Auditoria" })).toHaveAttribute("aria-current", "page")
    await userEvent.click(screen.getByRole("button", { name: "Mais secções" }))
    expect(screen.getAllByRole("menuitem").map((m) => m.textContent?.replace(/\d+$/, ""))).toEqual([
      "Perfis",
      "Sessões",
    ])
  })

  it("falls back to maxVisible when widths are zero", () => {
    barWidth = 0
    render(<IGRPTabs as="nav" overflow="menu" maxVisible={3} items={items} value="dados" />)
    expect(barLinks()).toEqual(["Dados", "Perfis", "Sessões"])
  })
})
