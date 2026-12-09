import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { IGRPBanner } from "../banner.js"
import { IGRPMenuNavigation } from "../menu-navigation.js"
import { IGRPModalDialogFooter, IGRPModalDialogHeader } from "../modal-dialog.js"
import { IGRPPageFooter } from "../page-footer.js"
import { IGRPPageHeader } from "../page-header/index.js"
import { IGRPTable } from "../table.js"
import { IGRPUnsavedChangesBar } from "../unsaved-changes-bar.js"

// DESIGN.md, Reflow Rule: below 480 px of height, what is fixed becomes static.
const SHORT = "[@media(max-height:479px)]:static"

describe("below 480 px of height, sticky parts become static", () => {
  it.each([
    ["environment banner", <IGRPBanner key="b" variant="environment" />, () => document.querySelector(".sticky")],
    [
      "page header",
      <IGRPPageHeader key="h" title="Pedidos" isSticky />,
      () => screen.getByText("Pedidos").closest(".sticky"),
    ],
    [
      "page footer",
      <IGRPPageFooter key="f" isSticky>
        rodapé
      </IGRPPageFooter>,
      () => screen.getByText("rodapé").closest(".sticky"),
    ],
    [
      "unsaved changes bar",
      <IGRPUnsavedChangesBar key="u" dirty submitLabel="Guardar" onCancel={() => {}} />,
      () => screen.getByRole("status").closest(".sticky"),
    ],
    [
      "dialog header",
      <IGRPModalDialogHeader key="mh" stickyHeader>
        cabeçalho
      </IGRPModalDialogHeader>,
      () => screen.getByText("cabeçalho"),
    ],
    [
      "dialog footer",
      <IGRPModalDialogFooter key="mf" stickyFooter>
        rodapé
      </IGRPModalDialogFooter>,
      () => screen.getByText("rodapé"),
    ],
    [
      "table header",
      <IGRPTable key="t" isHeaderSticky content={[{ a: 1 }]} columns={[{ header: "A", accessorKey: "a" as const }]} />,
      () => document.querySelector("thead"),
    ],
    [
      "menu navigation",
      <IGRPMenuNavigation
        key="n"
        isStickyTop
        sections={[{ id: "dados", label: "Dados", icon: "User" }]}
        title="Secções"
      />,
      () => document.querySelector("nav"),
    ],
  ] as const)("%s", (_, ui, find) => {
    render(ui)
    const el = find()
    expect(el).toHaveClass("sticky", SHORT)
  })
})
