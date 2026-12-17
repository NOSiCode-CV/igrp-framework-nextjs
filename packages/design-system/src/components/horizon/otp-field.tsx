"use client"

import type * as React from "react"
import { useId, useState } from "react"

import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../i18n/index.js"
import { IGRPAuthCardLayout, type IGRPAuthCardLayoutProps } from "./auth-card-layout.js"
import { IGRPButton } from "./button.js"
import { IGRPCodeField } from "./input/code-field.js"

// Canvas board «Iniciar sessão e código de verificação», step 2.

/** What `onSubmit` resolves to. */
type IGRPOtpResult = { ok: true } | { error: "invalid" } | { error: "expired" }

type IGRPOtpState = "idle" | "verifying" | "invalid" | "expired" | "resent"

interface IGRPOtpFieldProps extends Pick<
  IGRPAuthCardLayoutProps,
  "brand" | "controls" | "className" | "autoFocusTitle" | "eyebrow" | "steps" | "current"
> {
  /** Called only on «Verificar» or Enter, never when the last digit is typed. */
  onSubmit: (code: string) => IGRPOtpResult | Promise<IGRPOtpResult>
  /** Sends a new code; the countdown restarts when it resolves. */
  onResend: () => void | Promise<void>
  /** Where the code went, e.g. a masked email. The step never asks for it again. */
  destination: string
  /** Number of digits. Default 6. */
  length?: number
  /** Seconds the code is valid, shown in minutes. Default 600. */
  expiresIn?: number
  /** Seconds before «Reenviar código» is enabled. Default 60. */
  resendAfter?: number
  /** «Entrar com outra conta» as a link back to step 1. */
  switchAccountHref?: string
  /** «Entrar com outra conta» as a callback (when there is no href). */
  onSwitchAccount?: () => void
  name?: string
}

/**
 * Verification-code card: one numeric input (never one box per digit), «Verificar»,
 * «Reenviar código» with a countdown, and the invalid, expired and resent states.
 */
function IGRPOtpField({
  onSubmit,
  onResend,
  destination,
  length = 6,
  expiresIn = 600,
  resendAfter = 60,
  switchAccountHref,
  onSwitchAccount,
  name,
  brand,
  controls,
  className,
  autoFocusTitle,
  eyebrow,
  steps,
  current,
}: IGRPOtpFieldProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const fieldId = useId()
  const [code, setCode] = useState("")
  const [state, setState] = useState<IGRPOtpState>("idle")
  const [fieldError, setFieldError] = useState("")
  // Remounts the code field, which restarts its countdown.
  const [sent, setSent] = useState(0)

  function focusField() {
    const input = document.getElementById(fieldId) as HTMLInputElement | null
    input?.focus()
    input?.select()
  }

  function fail(message: string) {
    setFieldError(message)
    setState("invalid")
    focusField()
  }

  function apply(result: IGRPOtpResult) {
    if ("ok" in result) return
    if (result.error === "expired") setState("expired")
    else fail(igrpFormatMessage(i18n.otp.invalid, { length }))
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === "verifying" || state === "expired") return
    if (code.length < length) return fail(igrpFormatMessage(i18n.codeField.incomplete, { length }))
    setFieldError("")
    setState("verifying")
    Promise.resolve(onSubmit(code)).then(apply, () => setState("idle"))
  }

  function resend() {
    Promise.resolve(onResend()).then(
      () => {
        setCode("")
        setFieldError("")
        setState("resent")
        setSent((n) => n + 1)
        // The field remounts on this render; wait for it before moving focus to the new code.
        requestAnimationFrame(focusField)
        // A failed resend is the app's to report; the step stays as it was.
      },
      () => {}
    )
  }

  const switchAccount = switchAccountHref ? (
    <a href={switchAccountHref} className="text-link underline">
      {i18n.otp.switchAccount}
    </a>
  ) : onSwitchAccount ? (
    <IGRPButton variant="link" className="h-auto p-0" onClick={onSwitchAccount}>
      {i18n.otp.switchAccount}
    </IGRPButton>
  ) : null

  return (
    <IGRPAuthCardLayout
      brand={brand}
      controls={controls}
      className={className}
      autoFocusTitle={autoFocusTitle}
      eyebrow={eyebrow}
      steps={steps}
      current={current}
      title={i18n.otp.title}
      description={igrpFormatMessage(
        i18n.otp.sent,
        { length, destination, minutes: Math.round(expiresIn / 60) },
        locale
      )}
      error={state === "expired" ? i18n.otp.expired : undefined}
      footer={switchAccount}
    >
      <form noValidate onSubmit={handleSubmit} data-state={state} className="flex flex-col gap-4">
        <IGRPCodeField
          key={sent}
          id={fieldId}
          name={name}
          length={length}
          value={code}
          onValueChange={(next) => {
            setCode(next)
            if (fieldError) setFieldError("")
          }}
          error={fieldError || undefined}
          resendSeconds={resendAfter}
          onResend={resend}
        />
        <p role="status" className="text-sm text-muted-foreground">
          {state === "resent" ? igrpFormatMessage(i18n.otp.resent, { destination }) : ""}
        </p>
        {state === "expired" ? (
          <IGRPButton className="w-full" onClick={resend}>
            {i18n.otp.sendNew}
          </IGRPButton>
        ) : (
          <IGRPButton type="submit" className="w-full" loading={state === "verifying"} loadingText={i18n.otp.verifying}>
            {i18n.otp.verify}
          </IGRPButton>
        )}
      </form>
    </IGRPAuthCardLayout>
  )
}

export { IGRPOtpField, type IGRPOtpFieldProps, type IGRPOtpResult, type IGRPOtpState }
