import { afterEach, describe, expect, it, vi } from "vitest"
import { createRef } from "react"
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { z } from "zod"

import { IGRPForm, type IGRPFormHandle } from "../form/index.js"

import { IGRPInputFile } from "../input/file.js"
import { IGRPI18nProvider } from "../../../i18n/index.js"

type Upload = NonNullable<React.ComponentProps<typeof IGRPInputFile>["upload"]>

afterEach(() => vi.restoreAllMocks())

const png = (name = "foto.png", size = 2048) => new File([new Uint8Array(size)], name, { type: "image/png" })
const pdf = (name = "pedido.pdf") => new File([new Uint8Array(1024 * 1024)], name, { type: "application/pdf" })

function renderZone(props: Partial<React.ComponentProps<typeof IGRPInputFile>> = {}) {
  const { container } = render(<IGRPInputFile variant="dropzone" name="anexos" label="Anexos" multiple {...props} />)
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!
  return { input, zone: screen.getByRole("button", { name: /Anexos/ }) }
}

const rowOf = (name: string) => screen.getByText(name).closest("li")!
const findRow = async (name: string) => (await screen.findByText(name)).closest("li")!

describe("IGRPInputFile v3: arrastar", () => {
  it("diz «Largue para enviar» enquanto se arrasta um ficheiro", async () => {
    const { zone } = renderZone()
    fireEvent.dragEnter(zone, {
      dataTransfer: { types: ["Files"], items: [{ kind: "file", type: "image/png" }], files: [png()] },
    })
    expect(await within(zone).findByText("Largue para enviar")).toBeInTheDocument()
  })
})

describe("IGRPInputFile v3: cada ficheiro", () => {
  it("mostra a miniatura de uma imagem, o tipo e o tamanho", async () => {
    const { input } = renderZone()
    await userEvent.upload(input, png())
    const row = rowOf("foto.png")
    expect(within(row).getByRole("presentation").getAttribute("src")).toMatch(/^blob:/)
    expect(within(row).getByText(/^PNG · 2 kB$/)).toBeInTheDocument()
  })

  it("mostra o tipo e o tamanho de um PDF", async () => {
    const { input } = renderZone()
    await userEvent.upload(input, pdf())
    expect(within(rowOf("pedido.pdf")).getByText(/^PDF · 1 MB$/)).toBeInTheDocument()
  })
})

describe("IGRPInputFile v3: envio", () => {
  it("o progresso diz a percentagem e o tempo que falta, também no aria-valuetext", async () => {
    const now = vi.spyOn(Date, "now").mockReturnValue(0)
    let report: (loaded: number, total: number) => void = () => {}
    const upload: Upload = (_file, { onProgress }) => {
      report = onProgress
      return new Promise(() => {})
    }
    const { input } = renderZone({ upload })
    await userEvent.upload(input, png())

    now.mockReturnValue(21_334)
    act(() => report(64, 100))

    const bar = within(rowOf("foto.png")).getByRole("progressbar", { name: "Progresso do envio de foto.png" })
    expect(bar).toHaveAttribute("aria-valuetext", "64 % · faltam 12 s")
    expect(within(rowOf("foto.png")).getByText("64 % · faltam 12 s")).toBeInTheDocument()
  })

  it("um envio que falhou repete-se sem escolher o ficheiro outra vez, e não trava os outros", async () => {
    const upload = vi.fn<Upload>((file) =>
      file.name === "a.png" ? Promise.reject(new Error("500")) : Promise.resolve()
    )
    const { input } = renderZone({ upload })
    await userEvent.upload(input, [png("a.png"), png("b.png")])

    const failed = rowOf("a.png")
    expect(await within(failed).findByText("Falhou a 0 %. O ficheiro continua aqui.")).toBeInTheDocument()
    expect(await within(rowOf("b.png")).findByText("Carregado")).toBeInTheDocument()
    expect(within(failed).queryByRole("button", { name: /Retomar/ })).toBeNull()

    upload.mockImplementation(() => Promise.resolve())
    await userEvent.click(within(failed).getByRole("button", { name: "Tentar novamente a.png" }))
    expect(upload).toHaveBeenLastCalledWith(expect.objectContaining({ name: "a.png" }), expect.anything())
    expect(await within(rowOf("a.png")).findByText("Carregado")).toBeInTheDocument()
  })

  it("«Retomar» só aparece com envios por partes, e continua de onde parou", async () => {
    const upload = vi.fn<Upload>((_file, { onProgress }) => {
      onProgress(40, 100)
      return Promise.reject(new Error("rede"))
    })
    const { input } = renderZone({ upload, resumable: true })
    await userEvent.upload(input, png())

    const row = rowOf("foto.png")
    await userEvent.click(await within(row).findByRole("button", { name: "Retomar foto.png" }))
    expect(upload).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ offset: 40 }))
  })

  it("limpar o formulário cancela os envios em curso", async () => {
    let signal: AbortSignal | undefined
    const upload: Upload = (_file, options) => {
      signal = options.signal
      return new Promise(() => {})
    }
    const schema = z.object({ anexos: z.array(z.instanceof(File)) })
    const formRef = createRef<IGRPFormHandle<typeof schema>>()
    const { container } = render(
      <IGRPForm schema={schema} formRef={formRef} onSubmit={vi.fn()} defaultValues={{ anexos: [] }}>
        <IGRPInputFile variant="dropzone" name="anexos" label="Anexos" multiple upload={upload} />
      </IGRPForm>
    )
    await userEvent.upload(container.querySelector<HTMLInputElement>('input[type="file"]')!, png())
    expect(signal?.aborted).toBe(false)
    act(() => formRef.current!.reset())
    await waitFor(() => expect(signal?.aborted).toBe(true))
    expect(screen.queryByText("foto.png")).toBeNull()
  })

  it("durante o envio o X «Cancelar envio» aborta-o e tira a linha; depois, o X remove", async () => {
    let signal: AbortSignal | undefined
    let finish: () => void = () => {}
    const upload: Upload = (file, options) => {
      if (file.name === "foto.png") signal = options.signal
      return new Promise<void>((resolve) => file.name === "b.png" && (finish = resolve))
    }
    const { input } = renderZone({ upload })
    await userEvent.upload(input, [png(), png("b.png")])
    expect(within(rowOf("foto.png")).queryByRole("button", { name: "Remover foto.png" })).toBeNull()
    const cancel = within(rowOf("foto.png")).getByRole("button", { name: "Cancelar envio de foto.png" })
    expect(cancel.className).toMatch(/\bmax-md:size-11\b/)
    expect(cancel.className).toMatch(/focus-visible:focus-ring/)
    await userEvent.click(cancel)
    await waitFor(() => expect(signal?.aborted).toBe(true))
    expect(screen.queryByText("foto.png")).toBeNull()

    await act(async () => finish())
    expect(within(rowOf("b.png")).getByRole("button", { name: "Remover b.png" })).toBeInTheDocument()
    expect(within(rowOf("b.png")).queryByRole("button", { name: /Cancelar envio/ })).toBeNull()
  })

  it("a falha do envio é anunciada num role=alert da linha", async () => {
    const { input } = renderZone({ upload: () => Promise.reject(new Error("500")) })
    await userEvent.upload(input, png())
    const alert = within(rowOf("foto.png")).getByRole("alert")
    await waitFor(() => expect(alert).toHaveTextContent("Falhou a 0 %. O ficheiro continua aqui."))
  })
})

describe("IGRPInputFile v3: o id explícito ganha ao name (A1)", () => {
  it("na zona, os ids vêm do id e o name fica no input do formulário", () => {
    const { input, zone } = renderZone({ id: "docs", name: "anexos", helperText: "Até 10 MB." })
    expect(input).toHaveAttribute("name", "anexos")
    expect(zone.getAttribute("aria-labelledby")).toBe("docs-label docs-prompt docs-hint")
    expect(zone).toHaveAttribute("aria-describedby", "docs-description")
    expect(zone).toHaveAccessibleDescription("Até 10 MB.")
  })
})

describe("IGRPInputFile v3: prancheta, revisão", () => {
  const big = (name: string, mb: number, type = "image/png") =>
    new File([new Uint8Array(mb * 1024 * 1024)], name, { type })
  const pick = (input: HTMLInputElement, files: File[]) => fireEvent.change(input, { target: { files } })

  it("um ficheiro grande diz o tamanho que tem e o máximo, com o locale", async () => {
    const { input } = renderZone({ maxSize: 5 * 1024 * 1024 })
    pick(input, [big("fotografia.png", 12)])
    expect(within(await findRow("fotografia.png")).getByText("Tem 12 MB; o máximo é 5 MB.")).toBeInTheDocument()
  })

  it("os tamanhos do erro seguem o locale do provider, não o do runtime", async () => {
    const { container } = render(
      <IGRPI18nProvider locale="pt-PT">
        <IGRPInputFile variant="dropzone" name="f" label="F" maxSize={1572864} />
      </IGRPI18nProvider>
    )
    pick(container.querySelector<HTMLInputElement>('input[type="file"]')!, [
      new File([new Uint8Array(2621440)], "a.png", { type: "image/png" }),
    ])
    expect(await screen.findByText("Tem 2,5 MB; o máximo é 1,5 MB.")).toBeInTheDocument()
  })

  it("um tipo errado e ficheiros a mais têm mensagens do catálogo", async () => {
    const { input } = renderZone({ acceptTypes: { "application/pdf": [".pdf"] }, maxFiles: 1 })
    pick(input, [png("foto.png")])
    expect(within(await findRow("foto.png")).getByText("É PNG; aceita-se .pdf.")).toBeInTheDocument()
    pick(input, [pdf("a.pdf"), pdf("b.pdf")])
    expect(within(await findRow("b.pdf")).getByText("O máximo é 1 ficheiros.")).toBeInTheDocument()
  })

  it("a arrastar, a borda usa o token de controlo marcado", async () => {
    const { zone } = renderZone()
    fireEvent.dragEnter(zone, {
      dataTransfer: { types: ["Files"], items: [{ kind: "file", type: "image/png" }], files: [png()] },
    })
    await within(zone).findByText("Largue para enviar")
    expect(zone.className).toMatch(/\bborder-control-checked-border\b/)
    expect(zone.className.split(" ")).not.toContain("border-primary")
  })

  it("desativada, a zona usa o fundo muted e não a opacidade", () => {
    const { zone } = renderZone({ disabled: true })
    expect(zone.className).toMatch(/\bbg-muted\b/)
    expect(zone.className).toMatch(/\btext-muted-foreground\b/)
    expect(zone.className).not.toMatch(/opacity-50/)
  })

  it("com erro do campo ou ficheiro rejeitado, a borda é contínua e destrutiva", async () => {
    const { zone } = renderZone({ error: "Junte o documento." })
    expect(zone.className).toMatch(/\bborder-solid\b/)
    expect(zone.className).toMatch(/\bborder-destructive\b/)
    cleanup()
    const second = renderZone({ maxSize: 10 })
    expect(second.zone.className).not.toMatch(/\bborder-destructive\b/)
    pick(second.input, [png()])
    await screen.findByText(/^Tem /)
    expect(second.zone.className).toMatch(/\bborder-destructive\b/)
    expect(second.zone).toHaveAttribute("aria-invalid", "true")
  })

  it("«Carregado» é anunciado num role=status da linha", async () => {
    const { input } = renderZone({ upload: () => Promise.resolve() })
    await userEvent.upload(input, png())
    const status = within(rowOf("foto.png")).getByRole("status")
    await waitFor(() => expect(status).toHaveTextContent("Carregado"))
  })

  it("em ecrã estreito fica só o botão «Escolher ficheiro», que abre o seletor", async () => {
    const { input, zone } = renderZone()
    expect(zone.className).toMatch(/\bmax-sm:hidden\b/)
    const choose = screen.getByRole("button", { name: "Escolher ficheiro" })
    expect(choose.parentElement!.className.split(" ")).toContain("sm:hidden")
    const click = vi.spyOn(input, "click")
    await userEvent.click(choose)
    expect(click).toHaveBeenCalled()
  })

  it("o formulário não se submete enquanto há envios, e o campo diz porquê", async () => {
    let finish: () => void = () => {}
    const upload: Upload = () => new Promise<void>((resolve) => (finish = resolve))
    const onSubmit = vi.fn()
    const schema = z.object({ anexos: z.array(z.instanceof(File)) })
    const { container } = render(
      <IGRPForm
        schema={schema}
        formRef={createRef<IGRPFormHandle<typeof schema>>()}
        onSubmit={onSubmit}
        defaultValues={{ anexos: [] }}
      >
        <IGRPInputFile variant="dropzone" name="anexos" label="Anexos" multiple upload={upload} />
        <button type="submit">Guardar</button>
      </IGRPForm>
    )
    await userEvent.upload(container.querySelector<HTMLInputElement>('input[type="file"]')!, png())
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    expect(await screen.findByText("Aguarde que os ficheiros acabem de carregar.")).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()

    await act(async () => finish())
    await waitFor(() => expect(screen.queryByText("Aguarde que os ficheiros acabem de carregar.")).toBeNull())
    await userEvent.click(screen.getByRole("button", { name: "Guardar" }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
  })
})

describe("IGRPInputFile v3: rejeitados e hover, como no quadro", () => {
  const pick = (input: HTMLInputElement, files: File[]) => fireEvent.change(input, { target: { files } })

  it("um rejeitado é uma linha da lista, com nome, tamanho, a mensagem e o X, e não um aviso por cima", async () => {
    const { input } = renderZone({ maxSize: 5 * 1024 * 1024 })
    await userEvent.upload(input, png("ok.png"))
    pick(input, [new File([new Uint8Array(12 * 1024 * 1024)], "fotografia.png", { type: "image/png" })])
    const row = await waitFor(() => rowOf("fotografia.png"))
    expect(row.parentElement).toBe(rowOf("ok.png").parentElement)
    expect(within(row).getByText(/^PNG · 12 MB$/)).toBeInTheDocument()
    expect(within(row).getByText("Tem 12 MB; o máximo é 5 MB.")).toBeInTheDocument()
    expect(screen.queryByText("Erro no upload")).toBeNull()
    const remove = within(row).getByRole("button", { name: "Remover fotografia.png" })
    expect(remove.className).toMatch(/\bmax-md:size-11\b/)
    await userEvent.click(remove)
    expect(screen.queryByText("fotografia.png")).toBeNull()
    expect(screen.getByText("ok.png")).toBeInTheDocument()
  })

  it("no hover a borda da zona passa a --foreground, sem sombra", () => {
    const { zone } = renderZone()
    const classes = zone.className.split(" ")
    expect(classes).toContain("hover:border-foreground")
    expect(classes).not.toContain("hover:border-primary")
    expect(classes).not.toContain("hover:shadow-md")
  })
})

describe("IGRPInputFile v3: acertos ao quadro (registo 52)", () => {
  const pick = (input: HTMLInputElement, files: File[]) => fireEvent.change(input, { target: { files } })

  it("as linhas usam a borda --border; o rejeitado, a destrutiva", async () => {
    const { input } = renderZone({ maxSize: 5 * 1024 * 1024 })
    await userEvent.upload(input, png("ok.png"))
    pick(input, [new File([new Uint8Array(12 * 1024 * 1024)], "grande.png", { type: "image/png" })])
    expect(rowOf("ok.png").className.split(" ")).toContain("border-border")
    expect(rowOf("ok.png").className.split(" ")).not.toContain("border-input")
    expect((await findRow("grande.png")).className).toMatch(/\bborder-destructive\/45\b/)
  })

  it("um rejeitado que é imagem mostra o ícone de imagem; os outros, o de documento", async () => {
    const { input } = renderZone({ acceptTypes: { "text/plain": [".txt"] } })
    pick(input, [png("foto.png"), pdf("pedido.pdf")])
    expect((await findRow("foto.png")).querySelector("svg.lucide-image")).not.toBeNull()
    expect(rowOf("pedido.pdf").querySelector("svg.lucide-file-text")).not.toBeNull()
  })

  it("a falha diz a que percentagem parou e que o ficheiro continua", async () => {
    let report: (loaded: number, total: number) => void = () => {}
    let fail: (e: Error) => void = () => {}
    const upload: Upload = (_file, { onProgress }) => {
      report = onProgress
      return new Promise((_, reject) => (fail = reject))
    }
    const { input } = renderZone({ upload })
    await userEvent.upload(input, png())
    act(() => report(90, 100))
    await act(async () => fail(new Error("500")))
    expect(within(rowOf("foto.png")).getByRole("alert")).toHaveTextContent("Falhou a 90 %. O ficheiro continua aqui.")
  })

  it("«Carregado» é um badge de sucesso com ponto", async () => {
    const { input } = renderZone({ upload: () => Promise.resolve() })
    await userEvent.upload(input, png())
    const badge = await within(rowOf("foto.png")).findByText("Carregado")
    expect(badge.className).toMatch(/\brounded-full\b/)
    expect(badge.className).toMatch(/\btext-success\b/)
    expect(badge.className).toMatch(/\bbg-success\/10\b/)
    expect(badge.querySelector("[aria-hidden='true']")).not.toBeNull()
  })
})
