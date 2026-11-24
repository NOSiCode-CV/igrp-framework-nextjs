"use client"

import { toast, type ExternalToast } from "sonner"
import { useCallback, useMemo } from "react"
import { Toaster } from "../primitives/sonner.js"
import { useIGRPi18n } from "../../i18n/index.js"
import type { IGRPI18nStrings } from "../../i18n/strings.js"

/** Errors and toasts with an action stay until the user closes them. */
const STICKY = Number.POSITIVE_INFINITY

/** `Infinity` for an error or a toast with an action, unless the app gives its own duration. */
const durationFor = (type: IGRPToastKind, opts?: ExternalToast) =>
  opts?.duration ?? (type === "error" || opts?.action ? STICKY : undefined)

/** Toast type variants. */
type IGRPToastKind = "default" | "success" | "error" | "info" | "warning" | "loading"

/** Module-scope map for toast type dispatch (avoids allocation per call). */
const TOAST_TYPE_MAP = {
  success: toast.success,
  error: toast.error,
  info: toast.info,
  warning: toast.warning,
  loading: toast.loading,
  default: toast,
} as const

/**
 * Toast container. Place once in the app layout. Defaults: bottom right, 5 s, close button, the canvas look
 * (card surface, overlay shadow, status edge at 35%; no rich colours),
 * and the next-themes theme. An explicit `undefined` prop keeps the default.
 */
function IGRPToaster({
  position = "bottom-right",
  duration = 5000,
  closeButton = true,
  richColors = false,
  expand = false,
  theme,
  toastOptions,
  ...props
}: React.ComponentProps<typeof Toaster>) {
  const strings = useIGRPi18n().toast
  return (
    <Toaster
      position={position}
      duration={duration}
      closeButton={closeButton}
      richColors={richColors}
      expand={expand}
      // Without a theme, the primitive follows next-themes; an explicit `undefined` would switch that off.
      {...(theme && { theme })}
      // sonner's own names are English («Close toast», «Notifications»).
      containerAriaLabel={strings.region}
      // Replaces the primitive's toastOptions whole, so its upstream `cn-toast` hook is carried over.
      toastOptions={{
        closeButtonAriaLabel: strings.close,
        ...toastOptions,
        // Canvas «Identidades v3»: sonner's own CSS outranks a utility, hence the `!`.
        classNames: {
          toast: "cn-toast gap-2.5! px-3.5! py-3! shadow-(--shadow-overlay)!",
          title: "font-semibold!",
          description: "text-[13px]! text-muted-foreground!",
          success: "border-[color-mix(in_oklch,var(--success)_35%,transparent)]! [&_[data-icon]]:text-success",
          error: "border-[color-mix(in_oklch,var(--destructive)_35%,transparent)]! [&_[data-icon]]:text-destructive",
          warning: "border-[color-mix(in_oklch,var(--warning)_35%,transparent)]! [&_[data-icon]]:text-warning",
          info: "border-[color-mix(in_oklch,var(--info)_35%,transparent)]! [&_[data-icon]]:text-info",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  )
}

/**
 * Common props for all toast types.
 * @see useIGRPToast
 */
type IGRPCommonToastProps = ExternalToast & {
  /** Toast type. */
  type?: IGRPToastKind
  /** Toast title. */
  title?: React.ReactNode
  /** Toast description. */
  description?: React.ReactNode
  /** Raw content (overrides title/description). */
  content?: React.ReactNode
}

/**
 * Props for promise-based toasts.
 * @see useIGRPToast
 */
type IGRPPromiseToastProps<T> = IGRPCommonToastProps & {
  /** Promise to track. */
  promise: Promise<T>
  /** Loading message. */
  loading?: React.ReactNode
  /** Success message or render function. */
  success?: React.ReactNode | ((data: T) => React.ReactNode)
  /** Error message or render function. */
  error?: React.ReactNode | ((err: unknown) => React.ReactNode)
}

/**
 * Props for plain toasts (no promise).
 * @see useIGRPToast
 */
type PlainToastProps = IGRPCommonToastProps & {
  promise?: never
  loading?: never
  success?: never
  error?: never
}

type ToastProps<T> = IGRPPromiseToastProps<T> | PlainToastProps

type ToastStrings = IGRPI18nStrings["toast"]

const emptyText = (type: IGRPToastKind, strings: ToastStrings) =>
  type === "success" || type === "error" || type === "warning" || type === "loading" ? strings[type] : strings.info

function createToast<T>(props: IGRPPromiseToastProps<T>, strings: ToastStrings): string | number
function createToast(props: PlainToastProps, strings: ToastStrings): string | number
function createToast<T>(props: ToastProps<T>, strings: ToastStrings): string | number {
  if ("promise" in props && props.promise) {
    const { promise, loading, success, error, ...rest } = props
    const id = toast.promise(promise, {
      loading: loading ?? strings.loading,
      success: success ?? ((data: T) => (typeof data === "string" ? data : strings.success)),
      // Never the rejection's message: it can be technical. Stays open, like every error, the app's own too.
      error: (err: unknown) => ({
        message: (typeof error === "function" ? error(err) : error) ?? strings.error,
        duration: durationFor("error", rest),
      }),
      ...rest,
    })
    return id as string | number
  }

  const { type = "default", title, description, content, ...rest } = props as PlainToastProps

  if (content) return toast(content, rest)

  const fn = TOAST_TYPE_MAP[type] ?? toast
  // No generic title: without one, the description is the message; without either, the type's catalog text.
  const opts = { ...rest, description: title ? description : undefined, duration: durationFor(type, rest) }
  return fn(title || description || emptyText(type, strings), opts)
}

function useIGRPToast<T = unknown>() {
  const strings = useIGRPi18n().toast
  const igrpToast = useCallback(
    (props: ToastProps<T>) =>
      "promise" in props && props.promise
        ? createToast(props as IGRPPromiseToastProps<T>, strings)
        : createToast(props as PlainToastProps, strings),
    [strings]
  )

  const helpers = useMemo(
    () => ({
      success: (msg: React.ReactNode, opts?: ExternalToast) =>
        toast.success(msg, { ...opts, duration: durationFor("success", opts) }),
      error: (msg: React.ReactNode, opts?: ExternalToast) =>
        toast.error(msg, { ...opts, duration: durationFor("error", opts) }),
      info: (msg: React.ReactNode, opts?: ExternalToast) =>
        toast.info(msg, { ...opts, duration: durationFor("info", opts) }),
      warning: (msg: React.ReactNode, opts?: ExternalToast) =>
        toast.warning(msg, { ...opts, duration: durationFor("warning", opts) }),
      loading: (msg: React.ReactNode, opts?: ExternalToast) => toast.loading(msg, opts),
      dismiss: toast.dismiss,
    }),
    []
  )

  return useMemo(() => ({ igrpToast, ...helpers }), [igrpToast, helpers])
}

export { type IGRPPromiseToastProps, type PlainToastProps, useIGRPToast, IGRPToaster, durationFor }
