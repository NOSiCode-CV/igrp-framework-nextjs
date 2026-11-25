import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { Tabs, TabsList, TabsTrigger } from "../tabs.js"

// Seen with axe in Storybook (IGRPCaseFile): an inactive tab read #6c7885 on the page background,
// 4.27:1, below 4.5:1. `text-foreground/60` depends on what is behind it; the secondary text token
// (--muted-foreground, 6.41:1 on the background) does not.
describe("Tabs contrast", () => {
  it("an inactive trigger uses the secondary text token, not a translucent foreground", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Notas</TabsTrigger>
          <TabsTrigger value="b">Documentos</TabsTrigger>
        </TabsList>
      </Tabs>
    )
    const classes = screen.getByRole("tab", { name: "Documentos" }).className.split(/\s+/)
    expect(classes).toContain("text-muted-foreground")
    expect(classes).not.toContain("text-foreground/60")
  })
})
