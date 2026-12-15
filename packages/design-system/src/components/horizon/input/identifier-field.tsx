"use client"

import { useId, useRef, useState } from "react"
import { useFormContext } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import type { IGRPDisabledReasonProps } from "../../../types.js"
import { Button } from "../../primitives/button.js"
import { Field } from "../../primitives/field.js"
import { FormField, FormItem, FormLabel, useFormField } from "../../primitives/form.js"
import { Input } from "../../primitives/input.js"
import { IGRPFieldDescription, igrpDisabledProps, igrpFieldDescribedBy } from "../field-description.js"
import { IGRPLabel, IGRPRequiredMark } from "../label.js"
import { IGRPFormFieldMessage } from "../form/form-field.js"

/** The identity documents the field knows: NIF, CNI, passport and residence permit. */
type IGRPIdentifierDocument = "nif" | "cni" | "passport" | "residence"

/** What the registry said about a number. */
type IGRPIdentifierResult =
  { status: "found"; fields: { label: string; value: string }[] } | { status: "notFound" } | { status: "unverified" }

/** Looks a number up in the registry. Passed by the app, which knows the service; rejecting shows a generic error. */
type IGRPIdentifierLookup = (number: string) => Promise<IGRPIdentifierResult>

/** Minimum length of each document, decided 18/11/2026 (R39). */
const MIN_LENGTH: Record<IGRPIdentifierDocument, number> = { nif: 9, cni: 13, passport: 9, residence: 9 }
const DIGITS_ONLY: Record<IGRPIdentifierDocument, boolean> = {
  nif: true,
  cni: false,
  passport: false,
  residence: false,
}
// The CNI number (NIC) is aaaammdd + sex letter M/F + 3 digits + 1 control digit (DL 19/2014, art. 15.º).
// The control-digit algorithm is not public, so only the characters are checked.
const CNI_CHARS = /[^\dMF]/g

/**
 * Props for the IGRPIdentifierField component.
 * @see IGRPIdentifierField
 */
interface IGRPIdentifierFieldProps extends IGRPDisabledReasonProps {
  /** The document: sets the minimum length (NIF 9, CNI 13, passport 9, residence permit 9) and whether letters count. */
  documentType: IGRPIdentifierDocument
  /** Searches the registry. Leave it out when the person has no permission to search: there is no button then. */
  lookup?: IGRPIdentifierLookup
  /** Called with each answer of the registry, so the app can fill the linked fields. `null` when the number changes. */
  onResult?: (result: IGRPIdentifierResult | null) => void
  /** Field name; inside IGRPForm, the form value it binds to (the number, as text). */
  name?: string
  /** HTML id attribute. */
  id?: string
  /** Visible label. */
  label?: string
  /** Helper text, shown while the number is empty. */
  helperText?: string
  /** Validation error message. */
  error?: string
  /** Whether the field is required. */
  required?: boolean
  /** Whether the field is disabled. */
  disabled?: boolean
  /** Controlled number, outside a form. */
  value?: string
  /** Initial number, outside a form. */
  defaultValue?: string
  /** Called with the number as it is typed. */
  onValueChange?: (value: string) => void
  /** Additional CSS classes for the wrapper. */
  className?: string
}

/** A search and the number it ran for: shown only while the field still holds that number. */
type Search =
  | { state: "idle" }
  | ({ number: string } & (
      { state: "searching" } | { state: "done"; result: IGRPIdentifierResult } | { state: "failed" }
    ))

/**
 * A field for a NIF, CNI, passport or residence permit number, typed by hand in a monospaced font, with a
 * "Pesquisar" button that is active once the number reaches the document's minimum. The search never runs on
 * its own: only with the button or Enter. What the registry returns shows under the field. The component knows
 * no service: the app passes `lookup`, and without it (no permission) there is no button.
 */
function IGRPIdentifierField({
  documentType,
  lookup,
  onResult,
  name,
  id,
  label,
  helperText,
  error,
  required,
  disabled,
  disabledReason,
  value,
  defaultValue = "",
  onValueChange,
  className,
}: IGRPIdentifierFieldProps) {
  const i18n = useIGRPi18n()
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  const reason = disabled ? disabledReason : undefined
  // The outcome (found, unverified, error) describes the input, next to the help and the error.
  const resultId = `${fieldId}-result`
  const withResult = (describedBy: string | undefined, number: string) =>
    [describedBy, search.state !== "idle" && search.number === number && resultId].filter(Boolean).join(" ") ||
    undefined
  const formContext = useFormContext()
  const [local, setLocal] = useState(defaultValue)
  const [search, setSearch] = useState<Search>({ state: "idle" })
  // Only the latest search may answer: a slower earlier one must not overwrite it.
  const latest = useRef(0)

  const min = MIN_LENGTH[documentType]
  const digitsOnly = DIGITS_ONLY[documentType]
  const clean = (text: string) =>
    digitsOnly
      ? text.replace(/\D/g, "")
      : documentType === "cni"
        ? text.toUpperCase().replace(CNI_CHARS, "")
        : text.replace(/[^\dA-Za-z]/g, "").toUpperCase()

  const missingText = (number: string) => {
    const missing = min - number.length
    if (number.length === 0 || missing <= 0) return undefined
    if (digitsOnly) {
      return missing === 1
        ? i18n.identifierField.missingDigit
        : igrpFormatMessage(i18n.identifierField.missingDigits, { n: missing })
    }
    return missing === 1
      ? i18n.identifierField.missingChar
      : igrpFormatMessage(i18n.identifierField.missingChars, { n: missing })
  }

  const change = (text: string, write: (number: string) => void) => {
    const number = clean(text)
    write(number)
    onValueChange?.(number)
    if (search.state !== "idle") {
      latest.current += 1
      setSearch({ state: "idle" })
      onResult?.(null)
    }
  }

  const run = (number: string) => {
    if (!lookup || number.length < min || search.state === "searching") return
    const ticket = ++latest.current
    setSearch({ state: "searching", number })
    lookup(number).then(
      (result) => {
        if (ticket !== latest.current) return
        setSearch({ state: "done", number, result })
        onResult?.(result)
      },
      () => {
        if (ticket === latest.current) setSearch({ state: "failed", number })
      }
    )
  }

  const control = (number: string, write: (number: string) => void, inputProps: React.ComponentProps<"input">) => {
    const ready = number.length >= min && search.state !== "searching"
    return (
      <div className={cn("flex flex-col gap-2 sm:flex-row")}>
        <Input
          type="text"
          inputMode={digitsOnly ? "numeric" : "text"}
          autoComplete="off"
          spellCheck={false}
          className={cn("font-mono tracking-wide")}
          {...inputProps}
          value={number}
          onChange={(event) => change(event.target.value, write)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" || !lookup) return
            // Enter searches instead of submitting the form.
            event.preventDefault()
            run(number)
          }}
          {...igrpDisabledProps(disabled, reason)}
        />
        {lookup && (
          <Button
            type="button"
            variant="outline"
            className={cn("w-full sm:w-auto")}
            aria-disabled={!ready || !!disabled || undefined}
            aria-busy={search.state === "searching" || undefined}
            onClick={() => {
              if (ready && !disabled) run(number)
            }}
          >
            {i18n.identifierField.search}
          </Button>
        )}
      </div>
    )
  }

  // A number set from outside (`reset()`, `setValue()`, a new `value`) no longer matches its search: hide it.
  const outcome = (number: string) => {
    const shown = search.state === "idle" || search.number === number ? search : { state: "idle" as const }
    return (
      <div id={resultId} role="status" className={cn("text-sm empty:hidden")}>
        {shown.state === "searching" && <p className="text-muted-foreground">{i18n.identifierField.searching}</p>}
        {shown.state === "failed" && <p className="text-destructive">{i18n.identifierField.failed}</p>}
        {shown.state === "done" && shown.result.status === "notFound" && (
          <p className="text-destructive">{i18n.identifierField.notFound}</p>
        )}
        {shown.state === "done" && shown.result.status === "unverified" && (
          <p>
            <span className="font-medium text-warning">{i18n.identifierField.unverified}</span>{" "}
            <span className="text-muted-foreground">{i18n.identifierField.unverifiedHint}</span>
          </p>
        )}
        {shown.state === "done" && shown.result.status === "found" && (
          <div className="rounded-md border border-border bg-card p-3">
            <p className="font-medium">{i18n.identifierField.found}</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {shown.result.fields.map((item) => (
                <div key={item.label} className="contents">
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    )
  }

  if (formContext) {
    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field }) => {
          const number = String(field.value ?? "")
          const hint = reason || missingText(number) || helperText
          return (
            <FormItem data-disabled={disabled || undefined} className={className}>
              {label && (
                <FormLabel className="gap-0.5">
                  {label}
                  {required && <IGRPRequiredMark />}
                </FormLabel>
              )}
              <FormBound>
                {(wiring) =>
                  control(number, field.onChange, {
                    ...wiring,
                    "aria-describedby": withResult(wiring["aria-describedby"], number),
                    name: fieldName,
                    ref: field.ref,
                    onBlur: field.onBlur,
                  })
                }
              </FormBound>
              <IGRPFormFieldMessage
                reserve={!!label}
                helperText={hint}
                error={error}
                disabledReason={reason}
                disabled={disabled}
              />
              {outcome(number)}
            </FormItem>
          )
        }}
      />
    )
  }

  const number = value !== undefined ? value : local
  const hint = missingText(number) || helperText
  return (
    <Field data-disabled={disabled || undefined} className={className} data-invalid={error ? true : undefined}>
      {label && <IGRPLabel label={label} required={required} htmlFor={fieldId} />}
      {control(number, setLocal, {
        id: fieldId,
        name: fieldName,
        required,
        "aria-required": required,
        "aria-invalid": !!error || undefined,
        "aria-describedby": withResult(
          igrpFieldDescribedBy(fieldId, { error, disabledReason: reason, disabled, helperText: hint }),
          number
        ),
      })}
      <IGRPFieldDescription
        reserve={!!label}
        id={fieldId}
        error={error}
        disabledReason={reason}
        disabled={disabled}
        helperText={hint}
      />
      {outcome(number)}
    </Field>
  )
}

/** @internal The form item's id and error wiring, for a control that is not the FormControl's only child. */
function FormBound({ children }: { children: (wiring: React.ComponentProps<"input">) => React.ReactNode }) {
  const { formItemId, formInvalid, formDescribedBy } = useFormField()
  return children({ id: formItemId, "aria-invalid": formInvalid, "aria-describedby": formDescribedBy })
}

export {
  IGRPIdentifierField,
  type IGRPIdentifierFieldProps,
  type IGRPIdentifierDocument,
  type IGRPIdentifierLookup,
  type IGRPIdentifierResult,
}
