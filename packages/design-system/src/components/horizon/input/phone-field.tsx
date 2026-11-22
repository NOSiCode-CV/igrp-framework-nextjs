"use client"

import { useState } from "react"
import { isValidPhoneNumber, parsePhoneNumber } from "react-phone-number-input"

import { useIGRPi18n } from "../../../i18n/index.js"
import { useIGRPExternalFieldChange } from "../../../lib/use-external-field-change.js"
import { IGRPInputPhone, type IGRPInputPhoneProps } from "./phone.js"

/**
 * Props for the IGRPPhoneField component.
 * @see IGRPPhoneField
 */
type IGRPPhoneFieldProps = Omit<IGRPInputPhoneProps, "international">

/**
 * A phone number as it is written in Cabo Verde: the calling code apart, in a selector with +238 first,
 * and the national number in groups ("991 23 45"). The value is E.164 (`+2389912345`). Pasting a number
 * with its calling code moves the code to the selector. When the field is left, a number that is not valid
 * for its country says so: 7 digits for Cabo Verde, each country's own rules for the others.
 * Binds to IGRPForm by `name` when inside one.
 */
function IGRPPhoneField({ defaultCountry = "CV", error, onChange, onBlur, ...props }: IGRPPhoneFieldProps) {
  const i18n = useIGRPi18n()
  const [current, setCurrent] = useState(props.value ?? props.defaultValue ?? "")
  const [ownError, setOwnError] = useState<string | undefined>()

  // A value set from outside (a new `value`, `reset()`, `setValue()`) replaces the one checked and its error.
  const adopt = (value: unknown) => {
    setCurrent(typeof value === "string" ? value : "")
    setOwnError(undefined)
  }
  useIGRPExternalFieldChange(props.name ?? props.id ?? "", adopt)
  // A new `value` from the caller; one that only echoes the typing is already `current`.
  const [seenValue, setSeenValue] = useState(props.value)
  if (props.value !== seenValue) {
    setSeenValue(props.value)
    if (props.value !== undefined && props.value !== current) adopt(props.value)
  }

  const check = (value: string) => {
    if (!value || isValidPhoneNumber(value)) return undefined
    const country = parsePhoneNumber(value)?.country ?? defaultCountry
    return country === "CV" ? i18n.phoneField.invalidCv : i18n.phoneField.invalid
  }

  return (
    <IGRPInputPhone
      {...props}
      international={false}
      defaultCountry={defaultCountry}
      error={error || ownError}
      onChange={(value) => {
        setCurrent(value ?? "")
        // After the first error the field re-checks on every change, so the error goes as soon as it is right.
        if (ownError) setOwnError(check(value ?? ""))
        onChange?.(value)
      }}
      onBlur={(event) => {
        setOwnError(check(current))
        onBlur?.(event)
      }}
    />
  )
}

export { IGRPPhoneField, type IGRPPhoneFieldProps }
