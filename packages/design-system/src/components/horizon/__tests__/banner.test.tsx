import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { IGRPBanner } from "../banner.js"

describe("IGRPBanner environment", () => {
  it("is a named region with the badge and the catalog text, and has no close button", () => {
    render(<IGRPBanner variant="environment" environment="test" />)
    const region = screen.getByRole("region", { name: "Ambiente" })
    expect(region).toHaveTextContent("TESTES")
    expect(region).toHaveTextContent("Ambiente de testes: os dados não são reais.")
    expect(screen.queryByRole("button")).toBeNull()
    expect(screen.queryByRole("alert")).toBeNull()
    expect(region.className).toContain("sticky")
  })

  it("takes the text from children", () => {
    render(
      <IGRPBanner variant="environment" environment="staging">
        Dados de ensaio.
      </IGRPBanner>
    )
    const region = screen.getByRole("region", { name: "Ambiente" })
    expect(region).toHaveTextContent("PRÉ-PRODUÇÃO")
    expect(region).toHaveTextContent("Dados de ensaio.")
    expect(region).not.toHaveTextContent("confirme antes")
  })

  it("adds its height to scroll-padding-top while mounted", () => {
    const root = document.documentElement
    const { unmount } = render(<IGRPBanner variant="environment" environment="training" />)
    expect(screen.getByRole("region")).toHaveTextContent("FORMAÇÃO")
    expect(root.style.getPropertyValue("--igrp-environment-banner-height")).toBe("0px")
    expect(root.style.scrollPaddingTop).toContain("--igrp-environment-banner-height")
    unmount()
    expect(root.style.getPropertyValue("--igrp-environment-banner-height")).toBe("")
    expect(root.style.scrollPaddingTop).toBe("")
  })
})

describe("IGRPBanner maintenance", () => {
  it("shows the app text and can be dismissed", () => {
    const onDismiss = vi.fn()
    render(<IGRPBanner variant="maintenance" message="Manutenção no sábado." onDismiss={onDismiss} />)
    expect(screen.getByText("Manutenção no sábado.")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Dispensar" }))
    expect(onDismiss).toHaveBeenCalled()
    expect(screen.queryByText("Manutenção no sábado.")).toBeNull()
  })
})

describe("IGRPBanner announcement", () => {
  it("still works", () => {
    render(<IGRPBanner variant="announcement" message="Nova versão." />)
    expect(screen.getByText("Nova versão.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Dispensar" })).toBeInTheDocument()
  })
})
