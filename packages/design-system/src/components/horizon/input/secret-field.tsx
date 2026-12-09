"use client"

import { useEffect, useId, useRef, useState } from "react"

import { useIGRPi18n } from "../../../i18n/index.js"
import { Button } from "../../primitives/button.js"
import { cn } from "../cn.js"
import { IGRPFieldDescription } from "../field-description.js"
import { IGRPIcon } from "../icon/index.js"

/**
 * Props for the IGRPSecretField component.
 * @see IGRPSecretField
 */
interface IGRPSecretFieldProps {
  /** Field label, e.g. «Segredo do cliente». */
  label: string
  /** The secret. Copy always copies all of it, masked or not. */
  value: string
  /** Text under the value. Defaults to the catalog help that explains the mask. */
  helperText?: string
  /** Text of the copy button. Defaults to «Copiar». */
  copyLabel?: string
  className?: string
  /** Called after the value is copied to the clipboard. */
  onCopy?: (value: string) => void
}

/** Fixed mask length, so the mask does not reveal the secret's length. */
const MASK = "•".repeat(24) // igrp-i18n-ignore

/**
 * A read-only secret shown once (an OAuth client secret): masked by default, with
 * separate «Mostrar» and «Copiar» buttons. On narrow screens the buttons wrap under the value.
 */
function IGRPSecretField({ label, value, helperText, copyLabel, className, onCopy }: IGRPSecretFieldProps) {
  const i18n = useIGRPi18n()
  const id = useId()
  const [shown, setShown] = useState(false)
  const [status, setStatus] = useState("")
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const help = helperText ?? i18n.secretField.help

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    },
    []
  )

  // Promise handlers, not try/catch: the React Compiler cannot lower `?.` inside a try block.
  function handleCopy() {
    const announce = (message: string) => {
      setStatus(message)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => setStatus(""), 2000)
    }
    return Promise.resolve()
      .then(() => navigator.clipboard.writeText(value))
      .then(
        () => {
          onCopy?.(value)
          announce(i18n.secretField.copied)
        },
        () => announce(i18n.copyTo.copyFailed)
      )
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span id={`${id}-label`} className="text-sm font-medium">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={help ? `${id}-description` : undefined}
        className="flex flex-wrap items-center gap-2"
      >
        <code
          id={`${id}-value`}
          className="min-h-(--control-h) min-w-0 flex-1 basis-48 rounded-control border border-input bg-muted px-3 py-2 font-mono text-sm break-all"
        >
          {shown ? (
            value
          ) : (
            <>
              <span aria-hidden="true">{MASK}</span>
              <span className="sr-only">{i18n.secretField.hidden}</span>
            </>
          )}
        </code>
        <div className="flex flex-wrap gap-2 max-sm:w-full">
          <Button type="button" variant="outline" aria-controls={`${id}-value`} onClick={() => setShown((s) => !s)}>
            <IGRPIcon iconName={shown ? "EyeOff" : "Eye"} aria-hidden="true" />
            {shown ? i18n.secretField.hide : i18n.secretField.show}
          </Button>
          <Button type="button" variant="outline" className="max-sm:flex-1" onClick={handleCopy}>
            <IGRPIcon iconName="Copy" aria-hidden="true" />
            {copyLabel ?? i18n.secretField.copy}
          </Button>
        </div>
      </div>
      <p role="status" className="sr-only">
        {status}
      </p>
      <IGRPFieldDescription reserve={false} id={id} helperText={help} />
    </div>
  )
}

export { IGRPSecretField, type IGRPSecretFieldProps }
