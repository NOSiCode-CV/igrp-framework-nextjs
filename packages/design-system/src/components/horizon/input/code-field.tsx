"use client"

import { useEffect, useId, useState } from "react"

import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { Field } from "../../primitives/field.js"
import { Input } from "../../primitives/input.js"
import { IGRPButton } from "../button.js"
import { cn } from "../cn.js"
import { IGRPFieldDescription, igrpFieldDescribedBy } from "../field-description.js"
import { IGRPLabel } from "../label.js"

/**
 * Props for the IGRPCodeField component.
 * @see IGRPCodeField
 */
interface IGRPCodeFieldProps {
  /** The code, digits only. */
  value: string
  /** Called with the cleaned code (digits only, at most `length`). */
  onValueChange: (code: string) => void
  /** Number of digits. Default 6. */
  length?: number
  /** Defaults to «Código de verificação». */
  label?: string
  /** Defaults to the catalog help about pasting. */
  helperText?: string
  /** Error message; marks the input invalid. */
  error?: string
  /** Called once each time the code reaches `length` digits. */
  onComplete?: (code: string) => void
  /** Seconds before «Reenviar código» is enabled; the countdown restarts on each resend. Default 0. */
  resendSeconds?: number
  /** Shows the resend part. Called when the person asks for another code. */
  onResend?: () => void
  id?: string
  name?: string
  className?: string
}

/**
 * A verification code in one input (not one box per digit). Spaces, hyphens and other
 * non-digits are dropped on typing and on paste. With `onResend`, a countdown gates «Reenviar código».
 */
function IGRPCodeField({
  value,
  onValueChange,
  length = 6,
  label,
  helperText,
  error,
  onComplete,
  resendSeconds = 0,
  onResend,
  id,
  name,
  className,
}: IGRPCodeFieldProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const fieldId = id ?? _id
  const help = helperText ?? i18n.codeField.help
  const [remaining, setRemaining] = useState(resendSeconds)

  const counting = remaining > 0
  useEffect(() => {
    if (!counting) return
    const timer = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000)
    return () => clearInterval(timer)
  }, [counting])

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const next = event.target.value.replace(/\D/g, "").slice(0, length)
    if (next === value) return
    onValueChange(next)
    if (next.length === length) onComplete?.(next)
  }

  return (
    <Field className={className} data-invalid={error ? true : undefined}>
      <IGRPLabel htmlFor={fieldId} label={label ?? i18n.codeField.label} />
      <Input
        id={fieldId}
        name={name}
        value={value}
        onChange={handleChange}
        inputMode="numeric"
        autoComplete="one-time-code"
        // Room for a pasted code with separators ("123 456", "1-2-3-4-5-6"); the value keeps digits only.
        maxLength={length * 2}
        spellCheck={false}
        aria-invalid={!!error}
        aria-describedby={igrpFieldDescribedBy(fieldId, { error, helperText: help })}
        className="font-mono tracking-widest"
      />
      <IGRPFieldDescription reserve={false} id={fieldId} error={error} helperText={help} />
      {onResend && (
        <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-2")}>
          {/* The ticking text is not a live region: only the end is announced, by the status below. */}
          {remaining > 0 && (
            <p className="text-sm text-muted-foreground">
              {igrpFormatMessage(i18n.codeField.resendIn, { seconds: remaining })}
            </p>
          )}
          {/* Always mounted, so a screen reader sees it change once; hiding it while empty would drop the announcement. */}
          <p role="status" className="text-sm text-muted-foreground">
            {remaining > 0 ? "" : i18n.codeField.resendReady}
          </p>
          <IGRPButton
            type="button"
            variant="outline"
            className="max-md:w-full"
            disabled={remaining > 0}
            onClick={() => {
              onResend()
              setRemaining(resendSeconds)
            }}
          >
            {i18n.codeField.resend}
          </IGRPButton>
        </div>
      )}
    </Field>
  )
}

export { IGRPCodeField, type IGRPCodeFieldProps }
