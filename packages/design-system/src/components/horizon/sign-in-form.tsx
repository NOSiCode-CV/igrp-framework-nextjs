"use client"

import type * as React from "react"
import { useEffect, useId, useState } from "react"

import { igrpFormatMessage, useIGRPi18n, useIGRPLocale, useIGRPTimeZone } from "../../i18n/index.js"
import { Field } from "../primitives/field.js"
import { Input } from "../primitives/input.js"
import { IGRPAuthCardLayout, type IGRPAuthCardLayoutProps } from "./auth-card-layout.js"
import { IGRPButton } from "./button.js"
import { IGRPLabel } from "./label.js"

// Canvas board «Iniciar sessão e código de verificação», step 1 (WCAG 3.3.8 / 3.3.7).

/** What `onSubmit` resolves to. */
type IGRPSignInResult =
  { ok: true } | { error: "invalid"; attemptsLeft?: number } | { error: "locked"; retryAt: Date | string | number }

type IGRPSignInState = "idle" | "submitting" | "invalid" | "locked"

interface IGRPSignInFormProps extends Pick<IGRPAuthCardLayoutProps, "brand" | "controls" | "className"> {
  /** Called with the credentials; the form shows the error it resolves to. */
  onSubmit: (credentials: { username: string; password: string }) => IGRPSignInResult | Promise<IGRPSignInResult>
  /** Always shown, also while the account is locked. */
  forgotPasswordHref: string
  /** Defaults to «Email ou nome de utilizador». */
  usernameLabel?: string
  /** Prefills the username, e.g. when the person comes back from the code step. */
  defaultUsername?: string
}

/**
 * Sign-in card: username and password, «Mostrar» beside the password, forgot-password link.
 * Errors appear in the card and never say which field failed; paste and autofill are never blocked.
 */
function IGRPSignInForm({
  onSubmit,
  forgotPasswordHref,
  usernameLabel,
  defaultUsername = "",
  brand,
  controls,
  className,
}: IGRPSignInFormProps) {
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const timeZone = useIGRPTimeZone()
  const id = useId()
  const usernameId = `${id}-username`
  const passwordId = `${id}-password`
  const [username, setUsername] = useState(defaultUsername)
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [state, setState] = useState<IGRPSignInState>("idle")
  const [error, setError] = useState("")
  const [unlockAt, setUnlockAt] = useState(0)

  useEffect(() => {
    if (!unlockAt) return
    const timer = setTimeout(() => {
      setUnlockAt(0)
      setState("idle")
    }, unlockAt - Date.now())
    return () => clearTimeout(timer)
  }, [unlockAt])

  function apply(result: IGRPSignInResult) {
    // On success the app navigates away; staying busy avoids a second submit meanwhile.
    if ("ok" in result) return
    setPassword("")
    if (result.error === "invalid") {
      const n = result.attemptsLeft
      const attempts =
        n === undefined
          ? ""
          : n === 1
            ? i18n.signIn.attemptsLeftOne
            : igrpFormatMessage(i18n.signIn.attemptsLeft, { attempts: n }, locale)
      setError(attempts ? `${i18n.signIn.invalid} ${attempts}` : i18n.signIn.invalid)
      setState("invalid")
      return
    }
    const at = new Date(result.retryAt)
    const minutes = Math.max(1, Math.ceil((at.getTime() - Date.now()) / 60_000))
    const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone }).format(at)
    setError(igrpFormatMessage(minutes === 1 ? i18n.signIn.lockedOne : i18n.signIn.locked, { time, minutes }, locale))
    setUnlockAt(at.getTime())
    setState("locked")
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === "submitting" || state === "locked") return
    setShow(false)
    // Clearing the error lets the layout focus it again even when the next one has the same text.
    setError("")
    setState("submitting")
    // A rejected promise is the app's to report; the form only becomes usable again.
    Promise.resolve(onSubmit({ username, password })).then(apply, () => setState("idle"))
  }

  const busy = state === "submitting"

  return (
    <IGRPAuthCardLayout
      brand={brand}
      controls={controls}
      className={className}
      title={i18n.signIn.title}
      description={i18n.signIn.intro}
      error={error || undefined}
    >
      <form noValidate onSubmit={handleSubmit} data-state={state} className="flex flex-col gap-4">
        <Field>
          <IGRPLabel htmlFor={usernameId} label={usernameLabel ?? i18n.signIn.username} />
          <Input
            id={usernameId}
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            readOnly={busy}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </Field>
        <Field>
          <IGRPLabel htmlFor={passwordId} label={i18n.signIn.password} />
          <div className="flex gap-2">
            <Input
              id={passwordId}
              name="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              spellCheck={false}
              readOnly={busy}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <IGRPButton
              variant="outline"
              aria-pressed={show}
              aria-controls={passwordId}
              onClick={() => setShow((s) => !s)}
            >
              {i18n.signIn.show}
            </IGRPButton>
          </div>
        </Field>
        <p className="text-sm">
          <a href={forgotPasswordHref} className="text-link underline">
            {i18n.signIn.forgot}
          </a>
        </p>
        <IGRPButton
          type="submit"
          className="w-full"
          loading={busy}
          loadingText={i18n.signIn.submitting}
          disabled={state === "locked"}
          disabledReason={state === "locked" ? error : undefined}
        >
          {i18n.signIn.submit}
        </IGRPButton>
      </form>
    </IGRPAuthCardLayout>
  )
}

export { IGRPSignInForm, type IGRPSignInFormProps, type IGRPSignInResult, type IGRPSignInState }
