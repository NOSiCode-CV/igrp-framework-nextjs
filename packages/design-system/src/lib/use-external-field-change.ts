"use client"

import { useEffect } from "react"
import { get, useFormContext } from "react-hook-form"

/**
 * Calls `onExternal` with the field's value when something other than the field's own control sets it:
 * `reset()`, `setValue()`, a new `resetKey`. A field that keeps state of its own (the text being typed, its own
 * error, a search result) uses it to drop that state. The control's own changes reach the form as change or blur
 * events and are skipped. Does nothing outside a form.
 */
function useIGRPExternalFieldChange(name: string, onExternal: (value: unknown) => void) {
  const form = useFormContext()
  useEffect(() => {
    if (!form) return
    return form.subscribe({
      name,
      formState: { values: true },
      callback: ({ type, values }) => {
        if (type === undefined) onExternal(get(values, name))
      },
    })
  }, [form, name, onExternal])
}

export { useIGRPExternalFieldChange }
