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
    expect(await within(failed).findByText("O envio falhou. Tente novamente.")).toBeInTheDocument()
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

  it("remover um ficheiro a meio do envio cancela-o", async () => {
    let signal: AbortSignal | undefined
    const upload: Upload = (_file, options) => {
      signal = options.signal
      return new Promise(() => {})
    }
    const { input } = renderZone({ upload })
    await userEvent.upload(input, png())
    await userEvent.click(screen.getByRole("button", { name: "Remover foto.png" }))
    await waitFor(() => expect(signal?.aborted).toBe(true))
  })
})

describe("IGRPInputFile v3: o id explícito ganha ao name (A1)", () => {
  it("na zona, os ids vêm do id e o name fica no input do formulário", () => {
    const { input, zone } = renderZone({ id: "docs", name: "anexos", helperText: "Até 10 MB." })
    expect(input).toHaveAttribute("name", "anexos")
    expect(zone.getAttribute("aria-labelledby")).toBe("docs-label docs-prompt docs-hint")
    expect(zone).toHaveAttribute("aria-describedby", "docs-helper")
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
    expect(await screen.findByText("fotografia.png — Tem 12 MB; o máximo é 5 MB.")).toBeInTheDocument()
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
    expect(await screen.findByText("a.png — Tem 2,5 MB; o máximo é 1,5 MB.")).toBeInTheDocument()
  })

  it("um tipo errado e ficheiros a mais têm mensagens do catálogo", async () => {
    const { input } = renderZone({ acceptTypes: { "application/pdf": [".pdf"] }, maxFiles: 1 })
    pick(input, [png("foto.png")])
    expect(await screen.findByText("foto.png — É PNG; aceita-se .pdf.")).toBeInTheDocument()
    pick(input, [pdf("a.pdf"), pdf("b.pdf")])
    expect(await screen.findByText("b.pdf — O máximo é 1 ficheiros.")).toBeInTheDocument()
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
    await screen.findByText(/foto\.png — Tem/)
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
