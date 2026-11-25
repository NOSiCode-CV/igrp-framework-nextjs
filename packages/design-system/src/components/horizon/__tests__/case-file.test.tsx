import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { IGRPCaseFile, IGRPCaseFileDocuments, IGRPCaseFileNotes, type IGRPCaseFileNote } from "../case-file.js"

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }))

afterEach(() => vi.unstubAllGlobals())

const notes: IGRPCaseFileNote[] = [
  {
    id: "n1",
    author: "Marta Silva",
    at: "2026-11-08T09:02:00-01:00",
    text: "Confirmar com a direção se o perfil Formador continua necessário.",
  },
]

describe("IGRPCaseFile", () => {
  it("mostra o cabeçalho, os separadores com contagem e o histórico ao lado", async () => {
    render(
      <IGRPCaseFile
        header={{ title: "Ana Maria Lopes", status: <span>Ativa</span> }}
        sections={[
          { id: "resumo", label: "Resumo", content: <p>Dados</p> },
          { id: "documentos", label: "Documentos", count: 2, content: <p>Lista</p> },
        ]}
        history={<p>Marta Silva aprovou o pedido</p>}
      />
    )
    expect(screen.getByRole("heading", { level: 1, name: "Ana Maria Lopes" })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: /Documentos/ })).toHaveTextContent("2")
    expect(screen.getByText("Dados")).toBeInTheDocument()
    const aside = screen.getByRole("complementary", { name: "Histórico" })
    expect(within(aside).getByText("Marta Silva aprovou o pedido")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("tab", { name: /Documentos/ }))
    expect(screen.getByText("Lista")).toBeInTheDocument()
  })

  it("sem histórico não há coluna lateral", () => {
    render(<IGRPCaseFile header={{ title: "X" }} sections={[{ id: "a", label: "A", content: null }]} />)
    expect(screen.queryByRole("complementary")).toBeNull()
  })

  it("com href em todos os separadores, é uma navegação com a secção atual marcada", () => {
    render(
      <IGRPCaseFile
        header={{ title: "X" }}
        value="notas"
        sections={[
          { id: "resumo", label: "Resumo", href: "/u/1", content: <p>R</p> },
          { id: "notas", label: "Notas", href: "/u/1/notas", content: <p>N</p> },
        ]}
      />
    )
    const nav = screen.getByRole("navigation", { name: "Secções do dossiê" })
    expect(within(nav).getByRole("link", { name: /Notas/ })).toHaveAttribute("aria-current", "page")
    expect(screen.getByText("N")).toBeInTheDocument()
    expect(screen.queryByText("R")).toBeNull()
  })
})

describe("IGRPCaseFileNotes", () => {
  it("mostra as notas só de leitura, sem editar nem apagar, e sem formulário sem onAddNote", () => {
    render(<IGRPCaseFileNotes notes={notes} />)
    const list = screen.getByRole("list")
    expect(within(list).getByText("Marta Silva")).toBeInTheDocument()
    expect(within(list).getByText(/perfil Formador/)).toBeInTheDocument()
    expect(within(list).queryByRole("button")).toBeNull()
    expect(screen.queryByRole("textbox")).toBeNull()
  })

  it("lista vazia diz que ainda não há notas", () => {
    render(<IGRPCaseFileNotes notes={[]} />)
    expect(screen.getByText("Ainda não há notas.")).toBeInTheDocument()
  })

  it("explica que a nota não se edita depois de guardada", () => {
    render(<IGRPCaseFileNotes notes={notes} onAddNote={vi.fn()} />)
    expect(screen.getByRole("textbox", { name: "Nota nova" })).toHaveAccessibleDescription(
      /Depois de guardada não se edita: corrige-se com uma nota nova\./
    )
  })

  it("nota vazia: avisa e não chama onAddNote", async () => {
    const onAddNote = vi.fn()
    render(<IGRPCaseFileNotes notes={notes} onAddNote={onAddNote} />)
    await userEvent.click(screen.getByRole("button", { name: "Guardar nota" }))
    expect(screen.getByText("Escreva a nota.")).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: "Nota nova" })).toHaveFocus()
    expect(onAddNote).not.toHaveBeenCalled()
  })

  it("guarda: fica «A guardar…» enquanto espera e depois limpa a caixa", async () => {
    let resolve!: () => void
    const onAddNote = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    render(<IGRPCaseFileNotes notes={notes} onAddNote={onAddNote} />)
    const box = screen.getByRole("textbox", { name: "Nota nova" })
    await userEvent.type(box, "  Nova nota  ")
    await userEvent.click(screen.getByRole("button", { name: "Guardar nota" }))
    expect(onAddNote).toHaveBeenCalledWith("Nova nota")
    expect(screen.getByRole("button", { name: "A guardar…" })).toHaveAttribute("aria-disabled", "true")
    resolve()
    await waitFor(() => expect(box).toHaveValue(""))
    expect(screen.getByRole("button", { name: "Guardar nota" })).toBeInTheDocument()
  })

  it("se falha, mantém o texto, diz que não guardou e chama reportError", async () => {
    const report = vi.fn()
    vi.stubGlobal("reportError", report)
    const error = new Error("500")
    render(<IGRPCaseFileNotes notes={notes} onAddNote={() => Promise.reject(error)} />)
    const box = screen.getByRole("textbox", { name: "Nota nova" })
    await userEvent.type(box, "Texto")
    await userEvent.click(screen.getByRole("button", { name: "Guardar nota" }))
    await waitFor(() => expect(report).toHaveBeenCalledWith(error))
    expect(box).toHaveValue("Texto")
    expect(screen.getByText("A nota não foi guardada. Tente de novo.")).toBeInTheDocument()
  })
})

describe("IGRPCaseFileDocuments", () => {
  it("mostra tipo e tamanho formatado, abre e descarrega com o nome no botão", () => {
    render(
      <IGRPCaseFileDocuments
        documents={[
          { id: "d1", name: "despacho-0142.pdf", type: "PDF", size: 184_000, href: "/f/d1" },
          { id: "d2", name: "cni-ana-lopes.pdf", size: 1_200_000 },
        ]}
      />
    )
    const rows = screen.getAllByRole("listitem")
    expect(rows).toHaveLength(2)
    expect(within(rows[0]!).getByText(/PDF/)).toHaveTextContent(/184\s?kB/)
    expect(within(rows[1]!).getByText(/1,2\s?MB/)).toBeInTheDocument()
    expect(within(rows[0]!).getByRole("link", { name: "despacho-0142.pdf" })).toHaveAttribute("href", "/f/d1")
    const download = within(rows[0]!).getByRole("link", { name: "Descarregar despacho-0142.pdf" })
    expect(download).toHaveAttribute("download")
    expect(within(rows[1]!).queryByRole("link")).toBeNull()
  })

  it("lista vazia diz que ainda não há documentos", () => {
    render(<IGRPCaseFileDocuments documents={[]} />)
    expect(screen.getByText("Ainda não há documentos.")).toBeInTheDocument()
  })
})
