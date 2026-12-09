"use client"
// `useForm` returns the same object every render, so compiler memoization would freeze `children(form)`.
"use no memo"

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react"
import {
  type FieldErrors,
  type Mode,
  useForm,
  useFormContext,
  useFormState,
  type UseFormReturn,
  type Resolver,
} from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"

import { Form } from "../../primitives/form.js"
import { FieldSet } from "../../primitives/field.js"
import { cn } from "../cn.js"
import { IGRPAlert } from "../alert.js"
import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { IGRPFormContext } from "./form-context.js"
import { durationFor } from "../toaster.js"

// `useForm`'s `TFieldValues` generic is constrained to react-hook-form's
// `FieldValues`, which is `Record<string, any>`. To satisfy that constraint
// without re-importing `FieldValues` (and to keep the type local), we mirror
// its shape here. The `any`s on this single line are intentional and bounded —
// they exist to thread through to a third-party generic, not to weaken our
// public surface. The context generic (middle slot) is `unknown` since IGRPForm
// doesn't expose a form-context typing surface.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyZod = z.ZodType<Record<string, any>, any, any>
type InputOf<T extends AnyZod> = z.input<T>
type OutputOf<T extends AnyZod> = z.output<T>

type ResetFn<TSchema extends AnyZod> = UseFormReturn<InputOf<TSchema>, unknown, OutputOf<TSchema>>["reset"]

/**
 * Form handle exposed via formRef.
 * Extends react-hook-form's UseFormReturn with submit, reset, and error helpers.
 */
export type IGRPFormHandle<TSchema extends AnyZod> = UseFormReturn<InputOf<TSchema>, unknown, OutputOf<TSchema>> & {
  /** Programmatically submit the form. */
  submit: () => Promise<void>
  /** Reset form to default values. */
  reset: ResetFn<TSchema>
  /** Set a global form error message. */
  setGlobalError: (message: string) => void
  /** Clear the global form error. */
  clearGlobalError: () => void
  /** Whether the form is currently submitting. */
  isSubmitting: boolean
}

/**
 * Props for the IGRPForm component.
 * @see IGRPForm
 */
export interface IGRPFormProps<TSchema extends AnyZod> {
  /** Zod schema for validation. */
  schema: TSchema
  /** Initial form values. */
  defaultValues?: InputOf<TSchema>
  /**
   * Validation mode: 'onSubmit' | 'onChange' | 'onBlur' | 'onTouched' | 'all'. Default 'onTouched': a field is
   * validated when it loses focus, then on every change once it has an error.
   */
  validationMode?: Mode
  /** When fields re-validate after a failed validation: 'onChange' | 'onBlur' | 'onSubmit'. Default 'onChange'. */
  reValidationMode?: "onChange" | "onBlur" | "onSubmit"
  /** Called when form is valid and submitted. */
  onSubmit: (values: OutputOf<TSchema>) => void | Promise<void>
  /** Reset form to defaultValues after successful submit. */
  resetAfterSubmit?: boolean
  /**
   * Ref to the form handle, for imperative calls (`submit`, `reset`, `setValue`) from event handlers.
   * It is assigned after mount and reading it never re-renders, so don't read form state from it during
   * render — use the render-prop `children` or `useWatch` in a child instead.
   */
  formRef: React.RefObject<IGRPFormHandle<TSchema> | null>
  /**
   * Called when submission throws. When set, the error is not also logged to the console. The form shows the
   * catalog's message, never the thrown one; to show your own, call `formRef.current.setGlobalError(message)` here.
   */
  onError?: (error: unknown) => void
  /** Show toast on submission error. */
  showToastOnError?: boolean
  /** Show the error banner inside the form when submission throws. Default true. */
  showInlineError?: boolean
  /** CSS classes for the form element. */
  className?: string
  /** CSS classes for the grid wrapping form fields. */
  gridClassName?: string
  /**
   * Form content (IGRPFormField, inputs, etc.), or a function of the form instance. To switch fields on a
   * value, read it with `useWatch({ name })` in a child component: `form.watch(...)` inside this function
   * subscribes the form root, so every keystroke in that field re-renders the whole form.
   */
  children: React.ReactNode | ((form: UseFormReturn<InputOf<TSchema>, unknown, OutputOf<TSchema>>) => React.ReactNode)
  /** HTML id attribute. */
  id?: string
  /** Disable all form inputs. */
  disabled?: boolean
  /**
   * Key that resets the form when it changes (e.g. the record id when loading new data): values, dirty and
   * touched state and the global error all reset to the current `defaultValues`, even if the user had typed.
   * While set, `defaultValues` no longer re-sync on their own.
   */
  resetKey?: React.Key
}

/**
 * Form component with Zod validation and react-hook-form.
 * Provides IGRPFormContext for child fields. Use formRef to access submit/reset.
 */
function IGRPForm<TSchema extends AnyZod>({
  schema,
  defaultValues,
  validationMode = "onTouched",
  reValidationMode,
  onSubmit,
  resetAfterSubmit = false,
  formRef,
  onError,
  showToastOnError = false,
  showInlineError = true,
  className,
  gridClassName,
  children,
  id,
  disabled = false,
  resetKey,
}: IGRPFormProps<TSchema>) {
  const _id = useId()
  const ref = id ?? _id
  const i18n = useIGRPi18n()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | undefined>()
  // Bumped on every global error, so the same message twice still takes focus and is announced again.
  const [formErrorKey, setFormErrorKey] = useState(0)
  // Bumped on every submit that fails validation: opens the error summary and moves focus to it.
  const [invalidSubmits, setInvalidSubmits] = useState(0)
  const onInvalid = useCallback(() => setInvalidSubmits((n) => n + 1), [])
  const internalFormRef = useRef<IGRPFormHandle<TSchema> | null>(null)
  // Set synchronously, so a second submit in the same tick is ignored too (state would still read false).
  const submittingRef = useRef(false)
  const globalErrorRef = useRef<HTMLDivElement>(null)
  const globalErrorId = `${ref}-error`

  const form = useForm<InputOf<TSchema>, unknown, OutputOf<TSchema>>({
    resolver: zodResolver(schema) as Resolver<InputOf<TSchema>, unknown, OutputOf<TSchema>>,
    defaultValues,
    mode: validationMode,
    // `undefined` would override react-hook-form's own default and switch re-validation off.
    reValidateMode: reValidationMode ?? "onChange",
    // The error summary takes focus on submit; its links lead to each field.
    shouldFocusError: false,
  })

  // Sync defaultValues to form when they change. Three safety rails to avoid clobbering state:
  //   1. If the consumer opts into `resetKey`, prop sync is disabled (the resetKey effect below owns resets).
  //   2. Defaults already applied are never re-applied. `useForm` consumes `defaultValues` on the
  //      first render, so a mount-time `reset()` is redundant — and destructive: it runs *after*
  //      child effects and wipes rows that a child seeded (e.g. IGRPFormList with allowEmpty={false}),
  //      leaving an empty list that never re-seeds.
  //   3. If the form is dirty (user has typed), skip the reset — only refresh untouched defaults.
  // Consumers that *need* to overwrite dirty state with new defaults should bump `resetKey` or call `formRef.current?.reset()` themselves.
  // Read during render so react-hook-form registers the `isDirty` subscription; reading it
  // only inside the effect below would leave it unsubscribed on the runs that return early.
  const isDirty = form.formState.isDirty
  const syncedDefaultsRef = useRef(defaultValues)
  useEffect(() => {
    if (resetKey !== undefined) return
    if (!defaultValues) return
    if (syncedDefaultsRef.current === defaultValues) return
    if (isDirty) return
    syncedDefaultsRef.current = defaultValues
    form.reset(defaultValues)
  }, [form, defaultValues, resetKey, isDirty])

  // A changed `resetKey` overwrites everything, dirty or not — that's its whole point.
  const appliedResetKeyRef = useRef(resetKey)
  useEffect(() => {
    if (appliedResetKeyRef.current === resetKey) return
    appliedResetKeyRef.current = resetKey
    syncedDefaultsRef.current = defaultValues
    form.reset(defaultValues)
    setFormError(undefined)
  }, [form, resetKey, defaultValues])

  const clearGlobalError = useCallback(() => setFormError(undefined), [])
  const setGlobalError = useCallback((message: string) => {
    setFormError(message)
    setFormErrorKey((n) => n + 1)
  }, [])

  const handleSubmit = useCallback(
    async (values: OutputOf<TSchema>) => {
      if (submittingRef.current) return
      submittingRef.current = true
      setIsSubmitting(true)
      clearGlobalError()

      try {
        await onSubmit(values)

        if (resetAfterSubmit) {
          form.reset(defaultValues)
        }
      } catch (err) {
        if (!onError) console.error("Form submission failed:", err)
        // Never `err.message`: it can be technical or in another language. The app sets its own in `onError`.
        const errorMessage = i18n.form.submissionErrorFallback

        if (showInlineError) setGlobalError(errorMessage)

        if (showToastOnError) {
          toast.error(i18n.form.submissionErrorTitle, { description: errorMessage, duration: durationFor("error") })
        }

        onError?.(err)
      } finally {
        // Even when `onError` throws, or the form would stay locked.
        submittingRef.current = false
        setIsSubmitting(false)
      }
    },
    [
      clearGlobalError,
      onSubmit,
      resetAfterSubmit,
      form,
      defaultValues,
      setGlobalError,
      showToastOnError,
      showInlineError,
      onError,
      i18n,
    ]
  )

  const submitForm = useCallback(
    async () => form.handleSubmit(handleSubmit, onInvalid)(),
    [form, handleSubmit, onInvalid]
  )

  useEffect(() => {
    const handle: IGRPFormHandle<TSchema> = {
      ...form,
      submit: submitForm,
      reset: ((...args) => form.reset(...args)) as ResetFn<TSchema>,
      setGlobalError,
      clearGlobalError,
      isSubmitting,
    }

    if (formRef) {
      formRef.current = handle
    }
    internalFormRef.current = handle
  }, [form, submitForm, setGlobalError, clearGlobalError, isSubmitting, formRef])

  const handleFormSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      if (disabled) {
        e.preventDefault()
        return
      }
      form.handleSubmit(handleSubmit, onInvalid)(e)
    },
    [disabled, form, handleSubmit, onInvalid]
  )

  // The compiler is off in this file, so memoize by hand: a fresh object re-renders every consumer.
  useEffect(() => {
    if (formError) globalErrorRef.current?.focus()
  }, [formError, formErrorKey])

  const contextValue = useMemo(
    () => ({ form, isSubmitting, formError, disabled }),
    [form, isSubmitting, formError, disabled]
  )

  return (
    <IGRPFormContext value={contextValue}>
      <Form {...form}>
        <form
          className={className}
          onSubmit={handleFormSubmit}
          noValidate
          id={ref}
          aria-describedby={formError ? globalErrorId : undefined}
        >
          {/* Shown by CSS only while a field is required: one legend per form, before the first field. */}
          <p
            data-slot="form-required-note"
            aria-hidden="true"
            className={cn(
              "mb-4 hidden text-[13px] leading-[1.4] text-muted-foreground in-[form:has([aria-required=true],[required])]:block"
            )}
          >
            <span className={cn("text-destructive")}>*</span> {i18n.form.required}
          </p>
          <IGRPFormErrorSummary focusKey={invalidSubmits} formId={ref} />
          {formError && (
            // The wrapper takes focus after a failure, so a screen reader reads the alert at once.
            <div
              key={formErrorKey}
              ref={globalErrorRef}
              tabIndex={-1}
              className={cn("mb-4 rounded-md outline-none focus:focus-ring")}
            >
              <IGRPAlert variant="soft" color="destructive" id={globalErrorId}>
                {formError}
              </IGRPAlert>
            </div>
          )}
          <FieldSet disabled={disabled} className={cn("m-0 gap-0 border-0 p-0")}>
            <div className={cn("grid gap-(--field-gap)", gridClassName)}>
              {typeof children === "function" ? children(form) : children}
            </div>
          </FieldSet>
        </form>
      </Form>
    </IGRPFormContext>
  )
}

type FieldError = { name: string; message: string }

/** Every field error with a message, in form order, with its dotted path (`items.0.name`). */
function collectFieldErrors(errors: FieldErrors, prefix = ""): FieldError[] {
  return Object.entries(errors).flatMap(([key, error]) => {
    if (!error || typeof error !== "object") return []
    const name = key === "root" ? prefix : prefix ? `${prefix}.${key}` : key
    // A field error has a message string, and `setError` may leave out `type`; one without a message still ends here,
    // so the walk never goes into its `ref` (a DOM element) or into a string.
    if (typeof error.message === "string") return error.message ? [{ name, message: error.message }] : []
    if ("type" in error || "ref" in error) return []
    return collectFieldErrors(error as FieldErrors, name)
  })
}

/**
 * The summary at the top of the form after a submit with errors: it takes focus, counts the fields to fix and
 * links each error to its field. The count follows the corrections and it closes when every field is right.
 */
function IGRPFormErrorSummary({ focusKey, formId }: { focusKey: number; formId: string }) {
  const i18n = useIGRPi18n()
  const titleId = useId()
  const ref = useRef<HTMLDivElement>(null)
  const { errors } = useFormState()
  const { setFocus } = useFormContext()
  const items = collectFieldErrors(errors)
  // The submit (`focusKey`) whose summary was closed because every field became right; it stays closed until the next.
  const [closedAt, setClosedAt] = useState(0)
  if (focusKey !== 0 && items.length === 0 && closedAt !== focusKey) setClosedAt(focusKey)
  const open = focusKey !== 0 && closedAt !== focusKey && items.length > 0

  // Focus when a submit opens it, not each time the count changes.
  useEffect(() => {
    if (focusKey !== 0) ref.current?.focus()
  }, [focusKey])

  if (!open) return null

  const title =
    items.length === 1
      ? i18n.form.errorSummaryOne
      : igrpFormatMessage(i18n.form.errorSummaryOther, { count: items.length })

  // react-hook-form's error `ref` is a focus wrapper, not the element, so the control is found by its name.
  const controlOf = (name: string) =>
    document.getElementById(formId)?.querySelector<HTMLInputElement>(`[name="${CSS.escape(name)}"]`) ?? undefined
  /** The label's visible text, without the required mark or the screen-reader-only words. */
  const labelOf = (control?: HTMLInputElement) => {
    const label = control?.labels?.[0]
    if (!label) return undefined
    const copy = label.cloneNode(true) as HTMLElement
    copy.querySelectorAll('[aria-hidden="true"], .sr-only').forEach((node) => node.remove())
    return copy.textContent?.trim() || undefined
  }

  const goTo = (event: React.MouseEvent, name: string) => {
    event.preventDefault()
    setFocus(name)
    // Centred, so the field lands clear of a sticky header or action bar.
    document.activeElement?.scrollIntoView?.({ block: "center" })
  }

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby={titleId}
      tabIndex={-1}
      className={cn("mb-4 rounded-md border border-destructive bg-card p-4 text-sm outline-none focus:focus-ring")}
    >
      <p id={titleId} className={cn("font-semibold text-foreground")}>
        {title}
      </p>
      <ul className={cn("mt-2 flex list-disc flex-col gap-1 ps-5 text-destructive")}>
        {items.map((item) => {
          const control = controlOf(item.name)
          const label = labelOf(control)
          return (
            <li key={item.name}>
              <a
                href={`#${control?.id || item.name}`}
                className={cn("underline underline-offset-2")}
                onClick={(e) => goTo(e, item.name)}
              >
                {label ? igrpFormatMessage(i18n.form.errorSummaryItem, { label, message: item.message }) : item.message}
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export { IGRPForm }
