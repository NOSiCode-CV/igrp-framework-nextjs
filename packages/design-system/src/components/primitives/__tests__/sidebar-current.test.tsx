import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "../sidebar.js"

// Record 04: the active look (data-active) and the current page (aria-current) are separate. A folder
// button with an active child is isActive, but only the link to the page is the current page.
describe("SidebarMenuButton current page", () => {
  it("isActive marks the item visually without announcing it as the current page", () => {
    render(
      <SidebarProvider>
        <Sidebar collapsible="none">
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>Administração</SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton isActive asChild>
                  <a href="/utilizadores" aria-current="page">
                    Utilizadores
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )
    const folder = screen.getByRole("button", { name: "Administração" })
    expect(folder).toHaveAttribute("data-active", "true")
    expect(folder).not.toHaveAttribute("aria-current")
    expect(screen.getByRole("link", { name: "Utilizadores" })).toHaveAttribute("aria-current", "page")
  })
})
