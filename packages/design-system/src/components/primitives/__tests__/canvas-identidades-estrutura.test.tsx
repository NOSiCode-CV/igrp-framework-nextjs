import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "../sidebar.js"
import { IGRPPageHeader } from "../../horizon/page-header/index.js"

// Canvas «Horizon · Identidades v3», boards «IGRPListPage» and «IGRPDashboardPage»: the sidebar,
// its items and the page header. jsdom computes no Tailwind, so the look is read from the classes.
function renderSidebar() {
  render(
    <SidebarProvider>
      <Sidebar collapsible="none">
        <SidebarHeader data-testid="header">Centro de Aplicações</SidebarHeader>
        <SidebarContent>
          <SidebarGroup data-testid="group">
            <SidebarMenu data-testid="menu">
              <SidebarMenuItem>
                <SidebarMenuButton isActive>Utilizadores</SidebarMenuButton>
                <SidebarMenuBadge>42</SidebarMenuBadge>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

describe("canvas Identidades v3 · sidebar and page header (area 2)", () => {
  it("nav item: 36px tall, padding 0 10, gap 10, 18px icons, 600 when active", () => {
    renderSidebar()
    const item = screen.getByRole("button", { name: "Utilizadores" })
    expect(item).toHaveClass("h-(--item-h)", "px-2.5", "gap-2.5", "[&_svg]:size-[18px]", "data-active:font-semibold")
    expect(item.className).not.toMatch(/data-active:font-medium|(^|\s)p-2(\s|$)/)
  })

  it("items sit 2px apart", () => {
    renderSidebar()
    expect(screen.getByTestId("menu")).toHaveClass("gap-0.5")
  })

  it("sidebar padding 14 10 with 12 between header and menu", () => {
    renderSidebar()
    expect(screen.getByTestId("header")).toHaveClass("px-2.5", "pt-3.5")
    expect(screen.getByTestId("group")).toHaveClass("px-2.5", "pt-3")
  })

  it("count pill: round, muted background, fg 12/600", () => {
    renderSidebar()
    const badge = screen.getByText("42")
    expect(badge).toHaveClass("rounded-full", "bg-muted", "text-foreground", "font-semibold")
    expect(badge.className).not.toMatch(/(^|\s)rounded-md(\s|$)|font-medium/)
  })

  it("page header: 24px fg title (canvas «Horizonte») at -0.01em, muted description 2px below, action at the bottom", () => {
    const { container } = render(
      <IGRPPageHeader title="Utilizadores" description="42 utilizadores na NOSi">
        <button type="button">Convidar utilizador</button>
      </IGRPPageHeader>
    )
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveClass("sm:items-end")
    const headline = screen.getByText("Utilizadores").closest("[id]")?.parentElement?.querySelector(".text-foreground")
    expect(headline).toHaveClass(
      "text-foreground",
      "[&_:is(h1,h2,h3,h4,h5,h6)]:text-2xl",
      "[&_:is(h1,h2,h3,h4,h5,h6)]:tracking-[-0.01em]",
      "[&_p]:text-muted-foreground"
    )
    expect(screen.getByText("42 utilizadores na NOSi").parentElement).toHaveClass("gap-0.5")
  })
})
