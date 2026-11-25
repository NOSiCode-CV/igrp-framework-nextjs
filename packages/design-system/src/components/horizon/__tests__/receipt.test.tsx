import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { renderToString } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"

import { IGRPQRCode, IGRPReceipt, igrpCssString, igrpQRCodePath } from "../receipt.js"

const ISSUED = new Date("2026-11-10T11:43:00Z") // 10h43 in Cabo Verde (UTC−1)

const base = {
  number: "CMP-2026-000142",
  title: "Comprovativo de atribuição de acesso",
  issuer: { name: "Nome da entidade", unit: "Serviço ou direção" },
  items: [
    { label: "Titular", value: "Ana Maria Lopes" },
    { label: "Perfil atribuído", value: "Gestor de RH" },
  ],
  verification: { code: "7KQ42MZP9TXA", url: "https://entidade.cv/verificar/7KQ42MZP9TXA" },
  issuedAt: ISSUED,
  issuedBy: "Centro de Aplicações",
}

afterEach(() => vi.restoreAllMocks())

describe("igrpQRCodePath", () => {
  it("draws every dark module inside a 4-module quiet zone", () => {
    // "HELLO" at level M is a version 1 code: 21 modules, 29 with the quiet zone.
    const { size, d } = igrpQRCodePath("HELLO")
    expect(size).toBe(29)
    // The top-left finder pattern starts dark at module (0, 0), drawn at (4, 4).
    expect(d.startsWith("M4 4h1v1h-1z")).toBe(true)
    expect(d).not.toMatch(/M[0-3] /)
  })
})

describe("igrpCssString", () => {
  it("quotes a value for CSS content so it cannot close the string or the <style>", () => {
    const css = igrpCssString('A"</style>\\')
    expect(css).toBe('"A\\22 \\3c /style\\3e \\5c "')
  })
})

describe("IGRPQRCode", () => {
  it("is one image with an accessible name, drawn in currentColor", () => {
    render(<IGRPQRCode value="HELLO" label="Código QR para verificar" size={120} />)
    const svg = screen.getByRole("img", { name: "Código QR para verificar" })
    expect(svg).toHaveAttribute("viewBox", "0 0 29 29")
    expect(svg).toHaveAttribute("width", "120")
    expect(svg.querySelector("path")).toHaveAttribute("fill", "currentColor")
  })

  it("renders on the server, with no canvas", () => {
    expect(renderToString(<IGRPQRCode value="HELLO" label="QR" />)).toContain("<path")
  })
})

describe("IGRPReceipt", () => {
  it("shows the issuer, title, number and the data as a definition list", () => {
    render(<IGRPReceipt {...base} />)
    expect(screen.getByText("Nome da entidade")).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 1, name: base.title })).toBeInTheDocument()
    expect(screen.getAllByText("N.º CMP-2026-000142").length).toBeGreaterThan(0)
    const term = screen.getByText("Titular")
    expect(term.tagName).toBe("DT")
    expect(term.nextElementSibling).toHaveTextContent("Ana Maria Lopes")
  })

  it("shows the QR for the verification URL and the code in groups of four", () => {
    render(<IGRPReceipt {...base} />)
    expect(screen.getByRole("img", { name: "Código QR para verificar o comprovativo" })).toBeInTheDocument()
    expect(screen.getByText("7KQ4-2MZP-9TXA").tagName).toBe("CODE")
  })

  it("shows the issue date in Cabo Verde time and who issued it", () => {
    render(<IGRPReceipt {...base} />)
    expect(screen.getByText("Emitido a 10/11/2026, 10:43, por Centro de Aplicações")).toBeInTheDocument()
  })

  it("prints with window.print, or with onPrint when given; the button is screen only", async () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {})
    const { rerender } = render(<IGRPReceipt {...base} />)
    const button = screen.getByRole("button", { name: "Imprimir" })
    expect(button.className).toContain("print:hidden")
    await userEvent.click(button)
    expect(print).toHaveBeenCalledOnce()

    const onPrint = vi.fn()
    rerender(<IGRPReceipt {...base} onPrint={onPrint} />)
    await userEvent.click(screen.getByRole("button", { name: "Imprimir" }))
    expect(onPrint).toHaveBeenCalledOnce()
    expect(print).toHaveBeenCalledOnce()
  })

  it("sets an A4 page that repeats the number and «Página n de m» on every printed page", () => {
    const { container } = render(<IGRPReceipt {...base} />)
    const css = container.querySelector("style")!.textContent!
    expect(css).toContain("size: A4")
    expect(css).toContain("margin: 20mm")
    expect(css).toContain('"CMP-2026-000142"')
    expect(css).toContain('"Página " counter(page) " de " counter(pages)')
  })

  it("marks a void receipt and names the one that replaced it", () => {
    render(<IGRPReceipt {...base} status="void" replacedBy="CMP-2026-000151" />)
    expect(screen.getByText("Anulado")).toBeInTheDocument()
    expect(screen.getByText("Substituído pelo comprovativo CMP-2026-000151")).toBeInTheDocument()
  })

  describe('variant="verification"', () => {
    it("valid: says so with type, date and entity, never the holder's data", () => {
      render(<IGRPReceipt {...base} variant="verification" status="valid" />)
      expect(screen.getByRole("status")).toHaveTextContent("Comprovativo válido")
      expect(screen.getByRole("status")).toHaveTextContent(
        "Comprovativo de atribuição de acesso, emitido a 10/11/2026 pela entidade «Nome da entidade»."
      )
      expect(screen.queryByText("Ana Maria Lopes")).not.toBeInTheDocument()
      expect(screen.queryByRole("button", { name: "Imprimir" })).not.toBeInTheDocument()
    })

    it("void: names the replacement and when", () => {
      render(
        <IGRPReceipt
          variant="verification"
          status="void"
          issuer={base.issuer}
          voidedAt={new Date("2026-11-12T12:00:00Z")}
          replacedBy="CMP-2026-000151"
        />
      )
      expect(screen.getByRole("status")).toHaveTextContent("Comprovativo anulado")
      expect(screen.getByRole("status")).toHaveTextContent(
        "Foi substituído a 12/11/2026 pelo comprovativo CMP-2026-000151."
      )
    })

    it("not found: an alert that says where the code is", () => {
      render(<IGRPReceipt variant="verification" status="notFound" issuer={base.issuer} />)
      expect(screen.getByRole("alert")).toHaveTextContent("Nenhum comprovativo com este código")
      expect(screen.getByRole("alert")).toHaveTextContent("Confira os 12 caracteres.")
    })
  })

  // A receipt printed from the dark theme came out light-on-white, and the QR was light-on-dark on
  // screen. --paper and --ink stay light/dark in both themes, for paper and for scanners.
  it("prints ink on paper and draws the QR dark-on-light in both themes", () => {
    const { container } = render(<IGRPReceipt {...base} />)
    const qr = screen.getByRole("img", { name: /QR/ })
    expect(qr).toHaveClass("bg-paper", "text-ink")
    const sheet = container.querySelector("article") ?? container.firstElementChild!
    const all = [...container.querySelectorAll("*")].map((e) => String(e.getAttribute("class")))
    expect(all.some((c) => c.includes("print:bg-paper") && c.includes("print:text-ink"))).toBe(true)
    expect(sheet).toBeTruthy()
  })
})
