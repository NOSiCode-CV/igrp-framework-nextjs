"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import { useFormContext, Controller } from "react-hook-form"
import { useDropzone, type FileRejection } from "react-dropzone"
import { AlertCircle, FileText, ImageIcon, UploadCloud, X } from "lucide-react"

import { cn } from "../cn.js"
import { igrpOmitNonDomProps } from "../../../lib/dom-props.js"
import { igrpChainHandlers, igrpMergeRefs } from "../../../lib/form-binding.js"
import { igrpFormatMessage, useIGRPLocale, useIGRPi18n } from "../../../i18n/index.js"
import type { IGRPInputProps } from "../../../types.js"
import { Input } from "../../primitives/input.js"
import { Card } from "../../primitives/card.js"
import { Button } from "../../primitives/button.js"
import { Progress } from "../../primitives/progress.js"
import { IGRPLabel } from "../label.js"
import { Field, FieldDescription, FieldError } from "../../primitives/field.js"
import { igrpNumberFormat } from "../../../lib/intl.js"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A file entry tracked by the dropzone variant, including upload progress. */
export type FileWithProgress = {
  file: File
  progress: number
  uploaded: boolean
  error?: string
  /** Bytes sent so far, where a resumed upload continues from. */
  loaded?: number
  /** Seconds left, estimated from the rate so far. */
  remaining?: number
  /** Object URL of an image's thumbnail. */
  preview?: string
}

/**
 * Sends one file. Call `onProgress` as bytes go out; reject when it fails. `offset` is 0, or with `resumable`,
 * the bytes already sent when the person resumes. Stop when `signal` aborts: the file was removed.
 */
export type IGRPFileUpload = (
  file: File,
  options: { onProgress: (loaded: number, total: number) => void; signal: AbortSignal; offset: number }
) => Promise<void>

/**
 * Props for the IGRPInputFile component.
 * @see IGRPInputFile
 */
interface IGRPInputFileProps extends IGRPInputProps {
  /** Accepted file types (e.g. 'image/*', '.pdf'). For `variant="default"` only. */
  accept?: string
  /** Allow multiple file selection. */
  multiple?: boolean
  /**
   * Render mode.
   * - `"default"` — standard file input (default).
   * - `"dropzone"` — drag-and-drop zone with progress tracking.
   */
  variant?: "default" | "dropzone"
  // --- Dropzone-specific props ---
  /** Max file size in bytes (dropzone only). Default: 10 MB. */
  maxSize?: number
  /** Maximum number of accepted files (dropzone only). */
  maxFiles?: number
  /**
   * Accepted MIME types in react-dropzone format (dropzone only).
   * E.g. `{ "image/*": [".png", ".jpg"] }`
   */
  acceptTypes?: Record<string, string[]>
  /** Drop-zone label. Default: "Arraste arquivos aqui ou clique para selecionar". */
  dropzoneLabel?: string
  /** Hint shown below the label listing accepted types / size. Default: "Tipos aceitos". */
  dropzoneHint?: string
  /** Label for the remove-single-file button. Default: "Remover". */
  removeLabel?: string
  /** Label for the remove-all-files button. Default: "Remover todos". */
  removeAllLabel?: string
  /** Label shown during drag-active state. Default: "Solte os arquivos aqui". */
  dragActiveLabel?: string
  /** Label shown during drag when some files would be rejected. Default: "Alguns arquivos serão rejeitados". */
  dragRejectLabel?: string
  /** Prefix for the max file size constraint. Default: "Tamanho máx:". */
  maxSizeLabel?: string
  /** Prefix for the max file count constraint. Default: "Máx de arquivos:". */
  maxFilesLabel?: string
  /** @deprecated Rejected files are now rows of the file list, each with its own message; this title is no longer shown. */
  rejectedAlertTitle?: string
  /**
   * Sends each file as soon as it is picked (dropzone only). Each file then shows its progress with the time
   * left, and a failed one can be sent again from its row without picking it again; one failure never stops
   * the others.
   */
  upload?: IGRPFileUpload
  /** The service takes chunked uploads: a failed file offers "Retomar" from where it stopped (dropzone only). */
  resumable?: boolean
  /**
   * Called whenever the file list changes in `variant="dropzone"`.
   * Use this instead of `onChange` when in dropzone mode.
   */
  onFilesChange?: (files: File[]) => void
}

// ---------------------------------------------------------------------------
// Internal dropzone sub-component
// ---------------------------------------------------------------------------

interface IGRPDropzoneInternalProps {
  /** Base of the element ids. */
  id: string
  /** The file input's `name`, for the form. */
  name: string
  label?: string
  required?: boolean
  disabled?: boolean
  className?: string
  helperText?: string
  error?: string
  multiple?: boolean
  maxSize?: number
  maxFiles?: number
  acceptTypes?: Record<string, string[]>
  dropzoneLabel: string
  dropzoneHint: string
  removeLabel: string
  removeAllLabel: string
  dragActiveLabel: string
  dragRejectLabel: string
  maxSizeLabel: string
  maxFilesLabel: string
  onFilesChange?: (files: File[]) => void
  /** react-hook-form field onChange (when inside a form). */
  onFieldChange?: (value: File | FileList | File[] | null) => void
  /** react-hook-form field value (when inside a form), so `reset()` can clear the list. */
  fieldValue?: unknown
  upload?: IGRPFileUpload
  resumable?: boolean
}

/**
 * Key for a file row. Index keys re-map every row after a removal onto its
 * neighbour, which restarts the wrong progress bar and moves focus.
 */
function fileKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`
}

/** The type shown under a file's name: its extension, else the subtype of its MIME type ("PDF", "PNG"). */
function fileType(file: File): string {
  const extension = file.name.includes(".") ? file.name.split(".").pop() : file.type.split("/").pop()
  return (extension ?? "").toUpperCase()
}

function IGRPDropzoneInternal({
  id,
  name,
  label,
  required = false,
  disabled = false,
  className,
  helperText,
  error,
  multiple = true,
  maxSize = 10 * 1024 * 1024,
  maxFiles,
  acceptTypes,
  dropzoneLabel,
  dropzoneHint,
  removeLabel,
  removeAllLabel,
  dragActiveLabel,
  dragRejectLabel,
  maxSizeLabel,
  maxFilesLabel,
  onFilesChange,
  onFieldChange,
  fieldValue,
  upload,
  resumable = false,
}: IGRPDropzoneInternalProps) {
  const i18n = useIGRPi18n()
  const [files, setFiles] = useState<FileWithProgress[]>([])
  const uploads = useRef(new Map<File, AbortController>())
  const previews = useRef(new Set<string>())

  // Unmounting stops every upload and frees the thumbnails.
  useEffect(() => {
    const running = uploads.current
    const urls = previews.current
    return () => {
      running.forEach((controller) => controller.abort())
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [])

  const patch = useCallback((file: File, changes: Partial<FileWithProgress>) => {
    setFiles((prev) => prev.map((item) => (item.file === file ? { ...item, ...changes } : item)))
  }, [])

  const startUpload = useCallback(
    (file: File, offset: number) => {
      if (!upload) return
      uploads.current.get(file)?.abort()
      const controller = new AbortController()
      uploads.current.set(file, controller)
      const startedAt = Date.now()
      // A retry from the start shows 0 %, not where the failed attempt stopped.
      patch(file, { error: undefined, uploaded: false, remaining: undefined, ...(offset === 0 && { progress: 0 }) })

      upload(file, {
        signal: controller.signal,
        offset,
        onProgress: (loaded, total) => {
          if (controller.signal.aborted) return
          const seconds = (Date.now() - startedAt) / 1000
          const rate = seconds > 0 ? (loaded - offset) / seconds : 0
          patch(file, {
            loaded,
            progress: total > 0 ? Math.round((loaded / total) * 100) : 0,
            remaining: rate > 0 ? Math.round((total - loaded) / rate) : undefined,
          })
        },
      }).then(
        () => {
          if (!controller.signal.aborted) patch(file, { uploaded: true, progress: 100, remaining: undefined })
        },
        () => {
          // R15: the person reads what to do next, never the service's own message.
          if (!controller.signal.aborted) patch(file, { error: i18n.fileUpload.failed, remaining: undefined })
        }
      )
    },
    [upload, patch, i18n]
  )
  const [rejectedFiles, setRejectedFiles] = useState<FileRejection[]>([])
  const fieldRef = useRef<HTMLDivElement>(null)

  // The form is not submitted while a file is still uploading; the field says why. A native listener on the
  // form, because a react-hook-form resolver replaces every `setError` on submit.
  // shortcut: a programmatic `formRef.submit()` skips the DOM event and is not blocked; move into IGRPForm if needed.
  const busy = !!upload && files.some((item) => !item.uploaded && !item.error)
  const [blocked, setBlocked] = useState(false)
  if (blocked && !busy) setBlocked(false)
  useEffect(() => {
    const form = busy ? fieldRef.current?.closest("form") : null
    if (!form) return
    const stop = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
      setBlocked(true)
    }
    form.addEventListener("submit", stop)
    return () => form.removeEventListener("submit", stop)
  }, [busy])
  const shownError = error || (blocked ? i18n.fileUpload.busy : undefined)
  const invalid = !!shownError || rejectedFiles.length > 0

  // The picked files live in local state (they carry upload progress, which the
  // form value does not). That left the list stranded on `form.reset()`: the form
  // value went empty while the UI still showed every file. Mirror the clear.
  const fieldIsEmpty =
    fieldValue === undefined || fieldValue === null || (Array.isArray(fieldValue) && fieldValue.length === 0)
  const [lastFieldIsEmpty, setLastFieldIsEmpty] = useState(fieldIsEmpty)
  if (lastFieldIsEmpty !== fieldIsEmpty) {
    setLastFieldIsEmpty(fieldIsEmpty)
    if (fieldIsEmpty) {
      setFiles([])
      setRejectedFiles([])
    }
  }

  // The cleared files stop uploading and free their thumbnails too (side effects, so not during render).
  useEffect(() => {
    if (!fieldIsEmpty) return
    uploads.current.forEach((controller) => controller.abort())
    uploads.current.clear()
    previews.current.forEach((url) => URL.revokeObjectURL(url))
    previews.current.clear()
  }, [fieldIsEmpty])

  const updateFiles = useCallback(
    (next: FileWithProgress[]) => {
      setFiles(next)
      const rawFiles = next.map((f) => f.file)
      if (onFilesChange) onFilesChange(rawFiles)
      if (onFieldChange) {
        if (!multiple) {
          onFieldChange(rawFiles[0] ?? null)
        } else {
          onFieldChange(rawFiles)
        }
      }
    },
    [multiple, onFilesChange, onFieldChange]
  )

  // A file that leaves the list stops uploading and frees its thumbnail.
  const forget = useCallback((item: FileWithProgress) => {
    uploads.current.get(item.file)?.abort()
    uploads.current.delete(item.file)
    if (item.preview) {
      URL.revokeObjectURL(item.preview)
      previews.current.delete(item.preview)
    }
  }, [])

  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      const newItems: FileWithProgress[] = accepted.map((file) => {
        const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined
        if (preview) previews.current.add(preview)
        return { file, progress: 0, uploaded: false, preview }
      })

      if (multiple) {
        // react-dropzone checks `maxFiles` per drop only; files already kept count too.
        const room = maxFiles === undefined ? newItems.length : Math.max(0, maxFiles - files.length)
        const overflow: FileRejection[] = newItems.slice(room).map(({ file }) => ({
          // react-dropzone hands `onDrop` its own FileWithPath objects; the param is typed File.
          file: file as FileRejection["file"],
          errors: [{ code: "too-many-files", message: `${maxFilesLabel} ${maxFiles}` }],
        }))
        setRejectedFiles([...rejected, ...overflow])
        const kept = newItems.slice(0, room)
        updateFiles([...files, ...kept])
        kept.forEach(({ file }) => startUpload(file, 0))
      } else {
        setRejectedFiles(rejected)
        // A drop where every file is rejected keeps the file already picked.
        if (newItems.length > 0) {
          files.forEach(forget)
          updateFiles(newItems)
          newItems.forEach(({ file }) => startUpload(file, 0))
        }
      }
    },
    [multiple, maxFiles, maxFilesLabel, files, updateFiles, startUpload, forget]
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject, open } = useDropzone({
    onDrop,
    accept: acceptTypes,
    maxSize,
    maxFiles,
    multiple: multiple && maxFiles !== 1,
    disabled,
  })

  const removeFile = useCallback(
    (fileToRemove: File) => {
      files.filter((item) => item.file === fileToRemove).forEach(forget)
      updateFiles(files.filter((item) => item.file !== fileToRemove))
    },
    [files, updateFiles, forget]
  )

  const removeAllFiles = useCallback(() => {
    files.forEach(forget)
    updateFiles([])
    setRejectedFiles([])
  }, [files, updateFiles, forget])

  const removeRejectedFile = useCallback((index: number) => {
    setRejectedFiles((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const locale = useIGRPLocale()
  const formatFileSize = (bytes: number) => {
    const [value, unit] =
      bytes < 1024
        ? [bytes, "byte"]
        : bytes < 1024 * 1024
          ? [bytes / 1024, "kilobyte"]
          : [bytes / (1024 * 1024), "megabyte"]
    return igrpNumberFormat(locale, { style: "unit", unit, maximumFractionDigits: 1 }).format(value)
  }

  /** "64 % · faltam 12 s", or the percentage alone until the rate is known. */
  const progressText = ({ progress, remaining }: FileWithProgress) => {
    if (remaining === undefined) return igrpFormatMessage(i18n.fileUpload.progressNoTime, { percent: progress })
    const time =
      remaining < 60
        ? igrpFormatMessage(i18n.fileUpload.seconds, { n: remaining })
        : igrpFormatMessage(i18n.fileUpload.minutes, { n: Math.ceil(remaining / 60) })
    return igrpFormatMessage(i18n.fileUpload.progress, { percent: progress, time })
  }

  /** react-dropzone's own messages are English; the person reads the catalog's, with the size and the limit. */
  const rejectionText = (file: File, code: string) => {
    if (code === "file-too-large")
      return igrpFormatMessage(i18n.fileUpload.tooLarge, {
        size: formatFileSize(file.size),
        max: formatFileSize(maxSize),
      })
    if (code === "file-invalid-type")
      return igrpFormatMessage(i18n.fileUpload.wrongType, { type: fileType(file), types: formatAcceptedTypes() ?? "" })
    if (code === "too-many-files") return igrpFormatMessage(i18n.fileUpload.tooMany, { n: maxFiles ?? 1 })
    return i18n.fileUpload.rejected
  }

  const formatAcceptedTypes = () => {
    if (!acceptTypes) return null
    return Object.entries(acceptTypes)
      .map(([type, extensions]) => (type.startsWith(".") ? type : extensions.join(", ")))
      .join(", ")
  }

  const hint = (
    <>
      {acceptTypes && (
        <span>
          {dropzoneHint}: {formatAcceptedTypes()}
        </span>
      )}
      {maxSize !== undefined && acceptTypes ? <span> · </span> : null}
      {maxSize !== undefined ? (
        <span>
          {maxSizeLabel} {formatFileSize(maxSize)}
        </span>
      ) : null}
      {maxFiles !== undefined && (maxSize !== undefined || acceptTypes) ? <span> · </span> : null}
      {maxFiles !== undefined ? (
        <span>
          {maxFilesLabel} {maxFiles}
        </span>
      ) : null}
    </>
  )

  return (
    <Field data-disabled={disabled || undefined} ref={fieldRef} className={cn("gap-4", className)}>
      {/* No `for`: the zone is named via aria-labelledby, and `for` on the hidden input would open the dialog on label click. */}
      {label && <IGRPLabel label={label} required={required} labelId={`${id}-label`} htmlFor={undefined} />}

      {/* The zone is the control; react-dropzone's input (English "file upload" label) stays out of the a11y tree,
          and outside the zone, so no control is nested in it (axe nested-interactive). Clicking the zone still opens it. */}
      <input
        {...getInputProps({ "aria-hidden": true, "aria-label": undefined, style: { display: "none" } })}
        name={name}
      />
      <Card
        {...getRootProps({
          // react-dropzone makes the root focusable and keyboard-operable; expose it as the button it acts as.
          role: "button",
          // The visible hint (types, size) is part of the name, so the name holds all the text the zone shows.
          "aria-labelledby": label ? `${id}-label ${id}-prompt ${id}-hint` : `${id}-prompt ${id}-hint`,
          "aria-describedby": shownError ? `${id}-error` : helperText ? `${id}-description` : undefined,
          "aria-invalid": invalid || undefined,
          "aria-disabled": disabled || undefined,
        })}
        className={cn(
          "cursor-pointer border-dashed transition-[color,background-color,border-color,box-shadow] duration-(--duration-fast)",
          // Canvas «Hover»: the dashed edge darkens to the text colour, no shadow.
          "hover:border-foreground",
          "flex flex-col items-center gap-2 p-6 text-center max-sm:hidden",
          invalid && "border-solid border-destructive",
          // Three signals while a file is over the zone: a continuous border, the selection tint and the prompt.
          isDragActive && !isDragReject && "border-solid border-control-checked-border bg-accent",
          isDragReject && "border-destructive bg-destructive/10",
          disabled && "pointer-events-none border-transparent bg-muted text-muted-foreground"
        )}
      >
        <UploadCloud
          className={cn(
            "size-10",
            isDragActive && !isDragReject ? "text-link" : "text-muted-foreground",
            isDragReject && "text-destructive"
          )}
        />
        <div className="flex flex-col gap-1">
          <p id={`${id}-prompt`} className="text-sm font-medium">
            {isDragActive ? (isDragReject ? dragRejectLabel : dragActiveLabel) : dropzoneLabel}
          </p>
          {/* Text-only space: axe reads the zone's text with no break between paragraphs, so name and text would differ. */}{" "}
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        </div>
      </Card>

      {/* On a narrow screen there is no drop zone (it is hidden above): only the button, and the limits under it. */}
      <div className="flex flex-col gap-2 sm:hidden">
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full"
          disabled={disabled}
          onClick={open}
          aria-describedby={`${id}-hint-sm`}
        >
          <UploadCloud aria-hidden="true" />
          {i18n.fileUpload.chooseFile}
        </Button>
        <p id={`${id}-hint-sm`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      </div>

      {files.length + rejectedFiles.length > 0 && (
        <div className="flex flex-col gap-2">
          <ul className="flex flex-col gap-2">
            {files.map((item) => {
              const status = progressText(item)
              return (
                <li
                  key={fileKey(item.file)}
                  className="flex items-start justify-between gap-3 rounded-md border border-border p-2"
                >
                  {item.preview ? (
                    <img src={item.preview} alt="" className="size-10 shrink-0 rounded-sm object-cover" />
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-muted">
                      <FileText aria-hidden="true" className="size-5 text-muted-foreground" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {igrpFormatMessage(i18n.fileUpload.meta, {
                        type: fileType(item.file),
                        size: formatFileSize(item.file.size),
                      })}
                    </p>
                    {/* Always mounted, so a screen reader announces the failure when it appears. */}
                    {upload && (
                      <p role="alert" className="mt-1 text-xs text-destructive empty:hidden">
                        {item.error === i18n.fileUpload.failed
                          ? igrpFormatMessage(i18n.fileUpload.failedAt, { percent: item.progress }, locale)
                          : (item.error ?? null)}
                      </p>
                    )}
                    {upload && item.error && (
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Button
                          size="sm"
                          variant="outline"
                          type="button"
                          onClick={() => startUpload(item.file, resumable ? (item.loaded ?? 0) : 0)}
                          aria-label={igrpFormatMessage(
                            resumable ? i18n.fileUpload.resumeFile : i18n.fileUpload.retryFile,
                            { name: item.file.name }
                          )}
                        >
                          {resumable ? i18n.fileUpload.resume : i18n.fileUpload.retry}
                        </Button>
                      </div>
                    )}
                    {/* Always mounted, so a screen reader announces «Carregado» when it appears (WCAG 4.1.3). */}
                    {upload && (
                      <p role="status" className="mt-1 empty:hidden">
                        {item.uploaded ? (
                          <span className="inline-flex h-5.5 items-center gap-1.5 rounded-full bg-success/10 px-2 text-xs font-medium whitespace-nowrap text-success">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                            {i18n.fileUpload.uploaded}
                          </span>
                        ) : null}
                      </p>
                    )}
                    {upload && !item.uploaded && !item.error && (
                      <div className="mt-1 flex items-center gap-2">
                        <Progress
                          value={item.progress}
                          getValueLabel={() => status}
                          aria-label={igrpFormatMessage(i18n.inputFile.uploadProgress, { name: item.file.name })}
                          className="h-1 flex-1"
                        />
                        <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">{status}</span>
                      </div>
                    )}
                  </div>
                  {/* While it uploads the X cancels (and drops the row); afterwards it removes. */}
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    type="button"
                    onClick={() => removeFile(item.file)}
                    aria-label={igrpFormatMessage(
                      upload && !item.uploaded && !item.error ? i18n.inputFile.cancelUpload : removeLabel,
                      { name: item.file.name }
                    )}
                  >
                    <X className="size-4" />
                  </Button>
                </li>
              )
            })}
            {rejectedFiles.map((item, index) => (
              <li
                key={`rejected:${fileKey(item.file)}`}
                className="flex items-start justify-between gap-3 rounded-md border border-destructive/45 p-2"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-muted">
                  {item.file.type.startsWith("image/") ? (
                    <ImageIcon aria-hidden="true" className="size-5 text-muted-foreground" />
                  ) : (
                    <FileText aria-hidden="true" className="size-5 text-muted-foreground" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {igrpFormatMessage(i18n.fileUpload.meta, {
                      type: fileType(item.file),
                      size: formatFileSize(item.file.size),
                    })}
                  </p>
                  <p role="alert" className="mt-1 flex items-start gap-1.5 text-xs text-destructive">
                    <AlertCircle aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                    <span>{item.errors.map((e) => rejectionText(item.file, e.code)).join(" ")}</span>
                  </p>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  type="button"
                  onClick={() => removeRejectedFile(index)}
                  aria-label={igrpFormatMessage(removeLabel, { name: item.file.name })}
                >
                  <X className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" type="button" onClick={removeAllFiles} className="w-full">
            {removeAllLabel}
          </Button>
        </div>
      )}

      {helperText && !shownError && <FieldDescription id={`${id}-description`}>{helperText}</FieldDescription>}

      {shownError && <FieldError id={`${id}-error`}>{shownError}</FieldError>}
    </Field>
  )
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------

/**
 * File input with label, helper text, and form integration.
 *
 * Set `variant="dropzone"` to enable the drag-and-drop zone with progress
 * tracking. All UI strings are props with Portuguese defaults.
 */
function IGRPInputFile({
  name,
  id,
  label,
  className,
  required = false,
  disabled = false,
  labelClassName,
  accept,
  multiple = false,
  variant = "default",
  maxSize,
  maxFiles,
  acceptTypes,
  dropzoneLabel,
  dropzoneHint,
  removeLabel,
  removeAllLabel,
  dragActiveLabel,
  dragRejectLabel,
  maxSizeLabel,
  maxFilesLabel,
  // Deprecated and unused; taken out so it never reaches the DOM input of the default variant.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  rejectedAlertTitle,
  onFilesChange,
  upload,
  resumable,
  placeholder,
  onChange,
  error,
  helperText,
  ...props
}: IGRPInputFileProps) {
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id
  const i18n = useIGRPi18n()

  // Props still win; the catalog only supplies what the caller left out, so a
  // consumer that overrides these strings via IGRPI18nProvider gets them here too.
  const labels = {
    dropzoneLabel: dropzoneLabel ?? i18n.inputFile.dropzoneLabel,
    dropzoneHint: dropzoneHint ?? i18n.inputFile.dropzoneHint,
    removeLabel: removeLabel ?? i18n.inputFile.removeFile,
    removeAllLabel: removeAllLabel ?? i18n.inputFile.removeAllFiles,
    dragActiveLabel: dragActiveLabel ?? i18n.inputFile.dragActive,
    dragRejectLabel: dragRejectLabel ?? i18n.inputFile.dragReject,
    maxSizeLabel: maxSizeLabel ?? i18n.inputFile.maxSize,
    maxFilesLabel: maxFilesLabel ?? i18n.inputFile.maxFiles,
  }

  const inputRef = useRef<HTMLInputElement>(null)
  const formContext = useFormContext()

  // ── Dropzone variant ─────────────────────────────────────────────────────
  if (variant === "dropzone") {
    if (!formContext) {
      return (
        <IGRPDropzoneInternal
          id={fieldId}
          name={fieldName}
          label={label}
          required={required}
          disabled={disabled}
          className={className}
          helperText={helperText}
          error={error}
          multiple={multiple}
          maxSize={maxSize}
          maxFiles={maxFiles}
          acceptTypes={acceptTypes}
          dropzoneLabel={labels.dropzoneLabel}
          dropzoneHint={labels.dropzoneHint}
          removeLabel={labels.removeLabel}
          removeAllLabel={labels.removeAllLabel}
          dragActiveLabel={labels.dragActiveLabel}
          dragRejectLabel={labels.dragRejectLabel}
          maxSizeLabel={labels.maxSizeLabel}
          maxFilesLabel={labels.maxFilesLabel}
          onFilesChange={onFilesChange}
          upload={upload}
          resumable={resumable}
        />
      )
    }

    // Nested names (`itens.0.nome`) resolve through fieldState, not formState.errors[name].
    const errorMessage = error

    return (
      <Controller
        name={fieldName}
        control={formContext.control}
        render={({ field, fieldState }) => (
          <IGRPDropzoneInternal
            fieldValue={field.value}
            id={fieldId}
            name={fieldName}
            label={label}
            required={required}
            disabled={disabled}
            className={className}
            helperText={helperText}
            error={errorMessage || (fieldState.error?.message as string)}
            multiple={multiple}
            maxSize={maxSize}
            maxFiles={maxFiles}
            acceptTypes={acceptTypes}
            dropzoneLabel={labels.dropzoneLabel}
            dropzoneHint={labels.dropzoneHint}
            removeLabel={labels.removeLabel}
            removeAllLabel={labels.removeAllLabel}
            dragActiveLabel={labels.dragActiveLabel}
            dragRejectLabel={labels.dragRejectLabel}
            maxSizeLabel={labels.maxSizeLabel}
            maxFilesLabel={labels.maxFilesLabel}
            onFilesChange={onFilesChange}
            upload={upload}
            resumable={resumable}
            onFieldChange={field.onChange}
          />
        )}
      />
    )
  }

  // ── Default variant ───────────────────────────────────────────────────────
  if (!formContext) {
    return (
      <Field data-disabled={disabled || undefined}>
        {label && <IGRPLabel label={label} className={labelClassName} required={required} id={fieldId} />}
        <Input
          ref={inputRef}
          id={fieldId}
          name={fieldName}
          className={cn(
            "cursor-pointer p-0 pe-3 file:me-3 file:border-0 file:border-e file:border-input file:px-4 file:py-2 file:transition-colors",
            className
          )}
          type="file"
          disabled={disabled}
          aria-required={required || undefined}
          accept={accept}
          multiple={multiple}
          placeholder={placeholder}
          onChange={onChange}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : helperText ? `${fieldId}-description` : undefined}
          {...igrpOmitNonDomProps(props)}
        />

        {helperText && !error && <FieldDescription id={`${fieldId}-description`}>{helperText}</FieldDescription>}

        {error && <FieldError id={`${fieldId}-error`}>{error}</FieldError>}
      </Field>
    )
  }

  // Nested names (`itens.0.nome`) resolve through fieldState, not formState.errors[name].
  const errorMessage = error
  // The field owns onBlur/ref; the caller's copies run after it and never replace
  // it (see lib/form-binding.ts).
  const { onBlur, ref, ...callerProps } = igrpOmitNonDomProps(props)

  return (
    <Controller
      name={fieldName}
      control={formContext.control}
      render={({ field, fieldState }) => {
        const fieldIsEmpty = field.value === undefined || field.value === null || field.value?.length === 0
        return (
          <Field data-disabled={disabled || undefined}>
            {label && <IGRPLabel label={label} className={labelClassName} required={required} id={fieldId} />}
            <Input
              ref={igrpMergeRefs(inputRef, field.ref, ref, (node: HTMLInputElement | null) => {
                // A file input is uncontrolled: after `form.reset()` it would keep showing the old
                // name. The ref re-runs when `fieldIsEmpty` changes, so clear the DOM value then.
                if (node && fieldIsEmpty) node.value = ""
              })}
              id={fieldId}
              className={cn(
                "cursor-pointer p-0 pe-3 file:me-3 file:border-0 file:border-e file:border-input file:px-4 file:py-2 file:transition-colors",
                (fieldState.error || error) && "border-destructive",
                className
              )}
              type="file"
              disabled={disabled}
              aria-required={required || undefined}
              accept={accept}
              multiple={multiple}
              placeholder={placeholder}
              onChange={(e) => {
                const files = e.target.files
                const fileValue = multiple ? files : files?.[0] || null

                field.onChange(fileValue)

                if (onChange) {
                  onChange(e)
                }
              }}
              aria-invalid={!!fieldState.error || !!error}
              aria-describedby={
                errorMessage || fieldState.error
                  ? `${fieldId}-error`
                  : helperText
                    ? `${fieldId}-description`
                    : undefined
              }
              onBlur={igrpChainHandlers(field.onBlur, onBlur)}
              {...callerProps}
              name={fieldName}
            />

            {helperText && !errorMessage && !fieldState.error && (
              <FieldDescription id={`${fieldId}-description`}>{helperText}</FieldDescription>
            )}

            {(errorMessage || fieldState.error) && (
              <FieldError id={`${fieldId}-error`}>{errorMessage || fieldState.error?.message}</FieldError>
            )}
          </Field>
        )
      }}
    />
  )
}

export { IGRPInputFile, type IGRPInputFileProps }
