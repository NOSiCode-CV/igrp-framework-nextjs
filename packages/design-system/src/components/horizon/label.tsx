"use client"

import { cn } from "cn"
import { useIGRPi18n } from "../../i18n/index.js"
import { Label } from "../primitives/label.js"

/**
 * Props for the IGRPLabel component.
 * @see IGRPLabel
 */
type IGRPLabelProps = React.ComponentProps<typeof Label> & {
  /** Label text. */
  label?: string
  /** Show required indicator (*). */
  required?: boolean
  /** Id of the control this label names. */
  htmlFor?: string
  /**
   * Id of the `<label>` itself when `htmlFor` is set.
   * @deprecated Without `htmlFor`, `id` is still read as the control's id (with a warning). Pass `htmlFor`.
   */
  id?: string
  /** @deprecated Read as the control's id when there is no `htmlFor`. Pass `htmlFor`. */
  name?: string
  /** DOM id of the label element itself, for `aria-labelledby`. Same as `id` when `htmlFor` is set. */
  labelId?: string
}

/**
 * Required indicator for a label: a visual asterisk hidden from assistive tech plus
 * visually hidden text, so every control the label names announces it is required.
 * The separating space is its own text node: name computation trims each element's text.
 * @internal
 */
function IGRPRequiredMark() {
  const i18n = useIGRPi18n()
  return (
    <>
      <span aria-hidden="true" className="text-destructive">
        *
      </span>{" "}
      <span className="sr-only">{i18n.form.required}</span>
    </>
  )
}

/**
 * Form label with optional required indicator. Link it to its control with `htmlFor`.
 * The text is `label`, or `children` when `label` is absent.
 */
function IGRPLabel({
  label,
  children,
  className,
  required = false,
  htmlFor,
  name,
  id,
  labelId,
  ...props
}: IGRPLabelProps) {
  const legacyTarget = htmlFor === undefined ? (id ?? name) : undefined
  if (legacyTarget !== undefined && process.env.NODE_ENV !== "production") {
    console.warn(`IGRPLabel: "id"/"name" as the control's id is deprecated (got "${legacyTarget}"). Pass "htmlFor".`)
  }
  const text = label ?? children
  if (!text) return null

  return (
    // No htmlFor at all: no "for", rather than pointing at an id no control has.
    <Label
      id={htmlFor === undefined ? labelId : (labelId ?? id)}
      htmlFor={htmlFor ?? legacyTarget}
      className={cn("gap-0.5", className)}
      {...props}
    >
      {text}
      {required && <IGRPRequiredMark />}
    </Label>
  )
}

export { IGRPLabel, IGRPRequiredMark, type IGRPLabelProps }
