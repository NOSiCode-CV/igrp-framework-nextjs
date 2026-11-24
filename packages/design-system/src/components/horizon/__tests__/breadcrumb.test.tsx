import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPBreadcrumb } from "../breadcrumb.js"

const items = [
  { label: "Definições", href: "/settings" },
  { label: "Contas e serviços", href: "/settings/accounts" },
  { label: "Clientes OAuth", href: "/settings/accounts/clients" },
  { label: "Portal do Cidadão — Produção" },
]

describe("IGRPBreadcrumb", () => {
  it("names the nav, links the ancestors and marks the current page", () => {
    render(<IGRPBreadcrumb items={items} maxVisible={10} />)
    const nav = screen.getByRole("navigation", { name: "Caminho" })
    expect(within(nav).getByRole("link", { name: "Definições" })).toHaveAttribute("href", "/settings")
    expect(within(nav).getByRole("link", { name: "Clientes OAuth" })).toHaveAttribute(
      "href",
      "/settings/accounts/clients"
    )
    const current = within(nav).getByText("Portal do Cidadão — Produção")
    expect(current).toHaveAttribute("aria-current", "page")
    expect(current).toHaveAttribute("title", "Portal do Cidadão — Produção")
    expect(current.closest("a")).toBeNull()
    const separators = nav.querySelectorAll("[data-slot=breadcrumb-separator]")
    expect(separators).toHaveLength(3)
    for (const sep of separators) expect(sep).toHaveAttribute("aria-hidden", "true")
  })

  it("collapses the middle levels into a «Mais» menu with the full path", async () => {
    const user = userEvent.setup()
    render(<IGRPBreadcrumb items={items} maxVisible={3} />)
    const nav = screen.getByRole("navigation", { name: "Caminho" })
    // As in the canvas at 375 px: «… › Clientes OAuth › Portal do Cidadão — Produção».
    expect(within(nav).queryByRole("link", { name: "Contas e serviços" })).toBeNull()
    expect(within(nav).queryByRole("link", { name: "Definições" })).toBeNull()
    expect(within(nav).getByRole("link", { name: "Clientes OAuth" })).toBeInTheDocument()

    await user.click(within(nav).getByRole("button", { name: "Mais" }))
    const menu = await screen.findByRole("menu")
    expect(within(menu).getByRole("menuitem", { name: "Contas e serviços" })).toHaveAttribute(
      "href",
      "/settings/accounts"
    )
    expect(within(menu).getByRole("menuitem", { name: "Definições" })).toBeInTheDocument()
  })

  it("does not collapse when the path fits", () => {
    render(<IGRPBreadcrumb items={items.slice(1)} maxVisible={3} />)
    expect(screen.queryByRole("button", { name: "Mais" })).toBeNull()
  })
})
