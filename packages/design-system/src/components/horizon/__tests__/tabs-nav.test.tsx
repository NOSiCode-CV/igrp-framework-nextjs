import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPTabs, type IGRPTabItem } from "../tabs.js"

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
