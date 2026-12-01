"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import { useFormContext } from "react-hook-form"
import { ChevronDown } from "lucide-react"

import { cn } from "../cn.js"
import type { IGRPInputProps } from "../../../types.js"
import { InputGroup, InputGroupInput, InputGroupAddon, InputGroupButton } from "../../primitives/input-group.js"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from "../../primitives/dropdown-menu.js"
import { IGRPFormField } from "../form/form-field.js"
import { IGRPLabel } from "../label.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../i18n/index.js"
import { hexToFormat, formatToHex, detectFormat, type ColorFormat } from "../../../lib/color-utils.js"
import { Field, FieldError } from "../../primitives/field.js"

interface IGRPInputColorProps extends Omit<IGRPInputProps, "onChange" | "value" | "defaultValue"> {
  /** Initial color in any supported format. Default: "#000000" */
  defaultValue?: string
  /** Controlled color value in the active format. */
  value?: string
  /** Fires on every confirmed change; emits in the active format. */
  onChange?: (value: string) => void
  /** Locks the display format and hides the format dropdown. */
  format?: ColorFormat
  /** Format used when the value does not declare one. Default: "oklch" */
  defaultFormat?: ColorFormat
  /** Show/hide the text field + format dropdown. Default: true */
  showFormatValue?: boolean
  /** @deprecated Use `showFormatValue`. Will be removed in the next release. */
  showHexValue?: boolean
  /** Overrides the message shown when the typed color cannot be parsed. */
  invalidValueMessage?: string
  /**
   * Text colour drawn on the chosen colour (e.g. "#ffffff"). When set, the field shows the WCAG
   * contrast ratio, its level and a sample button, and is `aria-invalid` below 3:1.
   */
  contrastWith?: string
  /** Fires when the contrast ratio or level changes, so a form can block saving on "fail". */
  onContrastChange?: (ratio: number, level: IGRPContrastLevel) => void
}

/** WCAG level of a contrast ratio: "pass" ≥ 4.5, "warn" 3–4.5 (large text, icons), "fail" < 3. */
type IGRPContrastLevel = "pass" | "warn" | "fail"

/** sRGB relative luminance of a `#rrggbb` colour (WCAG 2.x). */
function relativeLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/** WCAG contrast ratio (1–21) between two `#rrggbb` colours, in either order. */
function igrpContrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

function igrpContrastLevel(ratio: number): IGRPContrastLevel {
  return ratio >= 4.5 ? "pass" : ratio >= 3 ? "warn" : "fail"
}

const CONTRAST_MESSAGE = { pass: "contrastPass", warn: "contrastWarn", fail: "contrastFail" } as const

const FORMAT_LABELS: Record<ColorFormat, string> = {
  hex: "HEX",
  rgb: "RGB",
  hsl: "HSL",
  oklch: "OKLCH",
}

// While the field is empty the native picker holds this instead of the last colour, so
// confirming that colour is a change the browser reports and the pick gets written.
// shortcut: confirming this near-black untouched writes nothing (no "OK unchanged" event), revisit if users report it.
const EMPTY_PICKER_HEX = "#000001" // igrp-i18n-ignore

const ALL_FORMATS: ColorFormat[] = ["hex", "rgb", "hsl", "oklch"]

/** Shared input props this component has no slot for — they must not reach the DOM. */
const IGRP_ONLY_INPUT_PROPS = ["showIcon", "iconName", "iconSize", "iconPlacement", "iconClassName"] as const

function toInputProps(props: Record<string, unknown>): React.ComponentProps<typeof InputGroupInput> {
  const rest: Record<string, unknown> = { ...props }
  for (const key of IGRP_ONLY_INPUT_PROPS) delete rest[key]
  return rest
}

function normalizeToHex(value: string | undefined, hint?: ColorFormat): string {
  if (!value) return "#000000"
  const fmt = hint ?? detectFormat(value) ?? "hex"
  return formatToHex(value, fmt) ?? "#000000"
}

interface ColorFieldProps {
  /** External value. `undefined` keeps the field uncontrolled. */
  value?: string
  defaultValue: string
  onChange: (value: string) => void
  onBlur?: () => void
  format?: ColorFormat
  defaultFormat: ColorFormat
  showFormatValue: boolean
  disabled?: boolean
  hasError: boolean
  invalidValueMessage?: string
  contrastWith?: string
  onContrastChange?: (ratio: number, level: IGRPContrastLevel) => void
  label?: string
  inputClassName?: string
  /** Rest props forwarded to the value text field. */
  inputProps?: React.ComponentProps<typeof InputGroupInput>
  /** react-hook-form's `field.ref` — lands on the picker, which is always rendered. */
  pickerRef?: React.Ref<HTMLInputElement>
  /** Set by `FormControl` in the form path — lands on the picker so the label targets it. */
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
  "aria-required"?: boolean
}

/**
 * Swatch + value field. Owns the in-progress text edit only — the committed color
 * always comes from `value` when the caller supplies one, so `reset()` / `setValue()`
 * and external updates stay in sync with what is rendered.
 */
function ColorField({
  value,
  defaultValue,
  onChange,
  onBlur,
  format: lockedFormat,
  defaultFormat,
  showFormatValue,
  disabled,
  hasError,
  invalidValueMessage,
  contrastWith,
  onContrastChange,
  label,
  inputClassName,
  inputProps,
  pickerRef,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  "aria-required": ariaRequired,
}: ColorFieldProps) {
  // The caller's blur/keydown run after the field's own, never instead of them.
  const { onBlur: callerOnBlur, onKeyDown: callerOnKeyDown, ...textInputProps } = inputProps ?? {}
  const i18n = useIGRPi18n()
  const locale = useIGRPLocale()
  const generatedId = useId()
  const controlId = id ?? generatedId
  const messageId = `${controlId}-invalid`
  const contrastId = `${controlId}-contrast`
  const ratioFormat = useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    [locale]
  )

  const [internalValue, setInternalValue] = useState(defaultValue)
  const [draft, setDraft] = useState<string | null>(null)
  const [pickedFormat, setPickedFormat] = useState<ColorFormat | null>(null)

  const source = value ?? internalValue

  // An external change (reset, setValue, a new controlled value) wins over an
  // in-progress edit — otherwise a rejected draft would survive a form reset.
  const [lastSource, setLastSource] = useState(source)
  if (source !== lastSource) {
    setLastSource(source)
    setDraft(null)
  }

  // Display in the format the value itself declares, so a stored hex is not
  // silently rewritten as oklch before the user touches anything.
  const format = lockedFormat ?? pickedFormat ?? detectFormat(source ?? "") ?? defaultFormat
  const parsedHex = source ? formatToHex(source, detectFormat(source) ?? format) : null
  const sourceInvalid = !!source && parsedHex === null

  // The swatch holds the last color that parsed, so it stays meaningful while the
  // value field shows text that does not.
  const [lastValidHex, setLastValidHex] = useState(() => normalizeToHex(source))
  if (parsedHex !== null && parsedHex !== lastValidHex) setLastValidHex(parsedHex)

  const hexValue = parsedHex ?? lastValidHex
  // No value (an unset or cleared form field) shows an empty swatch, not black or the last colour.
  const empty = !source
  const text = draft ?? (empty ? "" : sourceInvalid ? source : hexToFormat(hexValue, format))
  const contrastHex = contrastWith ? formatToHex(contrastWith, detectFormat(contrastWith) ?? "hex") : null
  const contrastRatio = contrastHex && !empty ? igrpContrastRatio(hexValue, contrastHex) : null
  const contrastLevel = contrastRatio === null ? null : igrpContrastLevel(contrastRatio)
  // Only a new ratio is news; a fresh callback identity is not, so the callback is read from a ref.
  const contrastCallback = useRef(onContrastChange)
  useEffect(() => {
    contrastCallback.current = onContrastChange
  })
  useEffect(() => {
    if (contrastRatio !== null && contrastLevel !== null) contrastCallback.current?.(contrastRatio, contrastLevel)
  }, [contrastRatio, contrastLevel])

  const invalid = hasError || sourceInvalid || ariaInvalid === true || contrastLevel === "fail"

  const emit = (next: string) => {
    setDraft(null)
    setInternalValue(next)
    onChange(next)
  }

  const commitDraft = () => {
    if (draft === null) return
    const trimmed = draft.trim()
    // An empty field is not a color — keep the one already selected.
    if (trimmed === "") {
      setDraft(null)
      return
    }
    // Accept a value in any recognised format and re-emit it in the active one.
    const parsed = formatToHex(trimmed, detectFormat(trimmed) ?? format)
    // Unparseable text is published as typed, so the field value never disagrees
    // with what the user sees; rejecting it is then the consumer schema's job.
    emit(parsed ? hexToFormat(parsed, format) : trimmed)
  }

  // A field-level error from the consumer already says what is wrong — don't stack.
  const showInvalidMessage = sourceInvalid && !hasError
  const describedByIds =
    [describedBy, showInvalidMessage ? messageId : null, contrastLevel ? contrastId : null].filter(Boolean).join(" ") ||
    undefined
  const formatLabel = FORMAT_LABELS[format]
  // With a visible label the picker is already named through `htmlFor`; only fall
  // back to an aria-label when there is none.
  const pickerLabel = label ? undefined : i18n.inputColor.pickerLabel

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        {/* Swatch — overflow-hidden removed so focus ring is not clipped */}
        <div
          className={cn(
            "relative size-(--control-h) shrink-0 rounded-md border border-input shadow-xs",
            "has-[:focus-visible]:focus-ring",
            invalid && "border-destructive",
            disabled && "opacity-50"
          )}
        >
          <input
            type="color"
            ref={pickerRef}
            id={controlId}
            className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            value={empty ? EMPTY_PICKER_HEX : hexValue}
            onChange={(e) => emit(hexToFormat(e.target.value, format))}
            onBlur={onBlur}
            disabled={disabled}
            aria-label={pickerLabel}
            aria-invalid={invalid || undefined}
            aria-describedby={describedByIds}
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-md"
            data-empty={empty || undefined}
            style={empty ? undefined : { backgroundColor: hexValue }}
          />
        </div>

        {showFormatValue && (
          <InputGroup className="flex-1" data-disabled={disabled || undefined}>
            <InputGroupInput
              {...textInputProps}
              className={inputClassName}
              value={text}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={(e) => {
                commitDraft()
                onBlur?.()
                callerOnBlur?.(e)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  commitDraft()
                }
                callerOnKeyDown?.(e)
              }}
              disabled={disabled}
              aria-label={`${label ?? i18n.inputColor.valueLabel} (${formatLabel})`}
              aria-invalid={invalid || undefined}
              aria-describedby={describedByIds}
              aria-required={ariaRequired || undefined}
            />
            {lockedFormat === undefined && (
              <InputGroupAddon align="inline-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <InputGroupButton
                      size="xs"
                      disabled={disabled}
                      // The visible format must be part of the name (WCAG 2.5.3, label in name).
                      aria-label={`${i18n.inputColor.formatSelectorLabel}: ${formatLabel}`}
                    >
                      {formatLabel}
                      <ChevronDown data-icon="inline-end" />
                    </InputGroupButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuGroup>
                      {ALL_FORMATS.map((fmt) => (
                        <DropdownMenuItem
                          key={fmt}
                          onSelect={() => {
                            setPickedFormat(fmt)
                            if (!empty) emit(hexToFormat(hexValue, fmt))
                          }}
                        >
                          {FORMAT_LABELS[fmt]}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </InputGroupAddon>
            )}
          </InputGroup>
        )}
      </div>

      {showInvalidMessage && (
        <FieldError id={messageId}>{invalidValueMessage ?? i18n.inputColor.invalidValueMessage}</FieldError>
      )}

      {contrastRatio !== null && contrastLevel !== null && (
        <div className="flex flex-wrap items-center gap-3">
          {/* No live region: read through aria-describedby, so it is not announced on every keystroke. */}
          <p
            id={contrastId}
            data-level={contrastLevel}
            className={cn(
              "min-w-0 flex-1 text-xs",
              contrastLevel === "pass" && "text-muted-foreground",
              contrastLevel === "warn" && "text-warning",
              contrastLevel === "fail" && "text-destructive"
            )}
          >
            {igrpFormatMessage(i18n.inputColor[CONTRAST_MESSAGE[contrastLevel]], {
              // Floored, so a failing 4.48 never reads «4,5».
              ratio: ratioFormat.format(Math.floor(contrastRatio * 10) / 10),
            })}
          </p>
          {/* A picture of the result, not text: the sample is drawn by a pseudo-element, so a failing pair is
              not reported by contrast checkers as the page's own text. */}
          <span
            aria-hidden="true"
            data-sample={i18n.inputColor.contrastSample}
            className="inline-flex h-8 shrink-0 items-center rounded-md px-3 text-sm font-medium before:content-[attr(data-sample)]"
            style={{ backgroundColor: hexValue, color: contrastHex! }}
          />
        </div>
      )}
    </div>
  )
}

/**
 * Color input with a native picker, an editable value field and a format selector.
 * Inside an IGRP form it binds to the field value; standalone it works controlled
 * (`value` + `onChange`) or uncontrolled (`defaultValue`).
 */
function IGRPInputColor({
  name,
  id,
  label,
  helperText,
  className,
  labelClassName,
  inputClassName,
  required,
  defaultValue = "#000000",
  value: controlledValue,
  onChange,
  format: formatProp,
  defaultFormat = "oklch",
  showFormatValue: showFormatValueProp,
  showHexValue,
  invalidValueMessage,
  contrastWith,
  onContrastChange,
  error,
  disabled,
  ...props
}: IGRPInputColorProps) {
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  const controlId = `${fieldId}-color`
  const formContext = useFormContext()
  const showFormatValue = showFormatValueProp ?? showHexValue ?? true

  const shared = {
    defaultValue,
    format: formatProp,
    defaultFormat,
    showFormatValue,
    disabled,
    invalidValueMessage,
    contrastWith,
    onContrastChange,
    label,
    inputClassName,
    inputProps: toInputProps(props),
  }

  if (formContext) {
    return (
      <IGRPFormField
        errorText={error}
        name={fieldName}
        label={label}
        helperText={helperText}
        className={className}
        required={required}
        control={formContext.control}
      >
        {(field, fieldState) => (
          <ColorField
            {...shared}
            // Never undefined: the field owns the value, so an unset one must not fall back to the internal default.
            value={field.value ?? ""}
            onChange={(display) => {
              field.onChange(display)
              onChange?.(display)
            }}
            onBlur={field.onBlur}
            pickerRef={field.ref}
            hasError={!!fieldState.error || !!error}
          />
        )}
      </IGRPFormField>
    )
  }

  return (
    <Field data-disabled={disabled || undefined} className={className}>
      {label && <IGRPLabel label={label} className={labelClassName} required={required} id={controlId} />}

      <ColorField
        {...shared}
        id={controlId}
        value={controlledValue}
        onChange={(display) => onChange?.(display)}
        hasError={!!error}
        aria-required={required}
        aria-describedby={
          [helperText && !error ? `${fieldId}-description` : null, error ? `${fieldId}-error` : null]
            .filter(Boolean)
            .join(" ") || undefined
        }
      />

      {helperText && !error && (
        <p id={`${fieldId}-description`} className="mt-2 text-xs text-muted-foreground" aria-live="polite">
          {helperText}
        </p>
      )}

      {error && <FieldError id={`${fieldId}-error`}>{error}</FieldError>}
    </Field>
  )
}

export { IGRPInputColor, igrpContrastRatio, igrpContrastLevel, type IGRPInputColorProps, type IGRPContrastLevel }
