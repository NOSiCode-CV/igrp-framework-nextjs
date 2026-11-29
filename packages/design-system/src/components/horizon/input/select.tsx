"use client"

import {
  useEffect,
  useId,
  useReducer,
  useMemo,
  useCallback,
  memo,
  Fragment,
  type SetStateAction,
  type Dispatch,
} from "react"
import Image from "next/image"
import { useFormContext } from "react-hook-form"
import { Circle } from "lucide-react"

import { igrpColorText } from "../../../lib/colors.js"
import { cn } from "../cn.js"
import type { IGRPInputProps, IGRPOptionsProps } from "../../../types.js"
import {
  useFormField,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../primitives/form.js"
import { Input } from "../../primitives/input.js"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../primitives/select.js"
import { IGRPButton } from "../button.js"
import { IGRPIcon } from "../icon/index.js"
import { IGRPLabel, IGRPRequiredMark } from "../label.js"
import { Field, FieldDescription } from "../../primitives/field.js"
import { useIGRPi18n } from "../../../i18n/index.js"

type SelectState = {
  selected: string
  search: string
  isOpen: boolean
}

type SelectAction =
  | { type: "SET_SELECTED"; payload: string }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "SET_OPEN"; payload: boolean }
  | { type: "RESET_SEARCH" }

/** Case- and accent-insensitive form for search: "sao" matches "São Vicente". */
const foldSearch = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

function selectReducer(state: SelectState, action: SelectAction): SelectState {
  switch (action.type) {
    case "SET_SELECTED":
      return { ...state, selected: action.payload }
    case "SET_SEARCH":
      return { ...state, search: action.payload }
    case "SET_OPEN":
      // Closing clears the search, so a reopen after a no-match search lists every option.
      return { ...state, isOpen: action.payload, search: action.payload ? state.search : "" }
    case "RESET_SEARCH":
      return { ...state, search: "" }
    default:
      return state
  }
}

/**
 * Props for the IGRPSelect component.
 * @see IGRPSelect
 */
type IGRPSelectProps = Omit<
  React.ComponentProps<typeof Select>,
  "value" | "defaultValue" | "onValueChange" | "children"
> &
  Omit<IGRPInputProps, "autoComplete" | "defaultValue" | "dir" | "value"> & {
    options: IGRPOptionsProps[]
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    placeholder?: string
    className?: string
    showSearch?: boolean
    required?: boolean
    error?: string
    showStatus?: boolean
    selectClassName?: string
    showGroup?: boolean
    id?: string
    label?: string
    labelClassName?: string
    helperText?: string
  }

/** @internal Select field with trigger and content. */
function IGRPSelectField({
  value,
  onChange,
  onOpenChange,
  disabled,
  options,
  placeholder,
  isOpen,
  label,
  showSearch,
  search,
  setSearch,
  onResetSearch,
  filteredOptions,
  showStatus,
  showGroup,
  className,
  triggerId,
  triggerAriaLabel,
  triggerAriaLabelledby,
  triggerAriaInvalid,
  triggerAriaDescribedBy,
  triggerAriaRequired,
  triggerRef,
  ...selectProps
}: {
  value: string
  onChange: (val: string) => void
  onOpenChange: (open: boolean) => void
  disabled?: boolean
  options: IGRPOptionsProps[]
  placeholder: string
  isOpen: boolean
  label: string
  showSearch: boolean
  search: string
  setSearch: Dispatch<SetStateAction<string>>
  onResetSearch: () => void
  filteredOptions: IGRPOptionsProps[]
  showStatus: boolean
  showGroup: boolean
  className?: string
  triggerId?: string
  triggerAriaLabel?: string
  triggerAriaLabelledby?: string
  triggerAriaInvalid?: boolean
  triggerAriaDescribedBy?: string
  triggerAriaRequired?: boolean
  triggerRef?: React.Ref<HTMLButtonElement>
} & Omit<React.ComponentProps<typeof Select>, "value" | "onValueChange" | "onOpenChange" | "children">) {
  return (
    <Select value={value} onValueChange={onChange} onOpenChange={onOpenChange} disabled={disabled} {...selectProps}>
      <IGRPSelectTrigger
        className={className}
        showStatus={showStatus}
        value={value}
        options={options}
        placeholder={placeholder}
        isOpen={isOpen}
        label={label}
        triggerId={triggerId}
        triggerAriaLabel={triggerAriaLabel}
        triggerAriaLabelledby={triggerAriaLabelledby}
        triggerAriaInvalid={triggerAriaInvalid}
        triggerAriaDescribedBy={triggerAriaDescribedBy}
        triggerAriaRequired={triggerAriaRequired}
        triggerRef={triggerRef}
      />
      <IGRPSelectContent
        showSearch={showSearch}
        search={search}
        setSearch={setSearch}
        onResetSearch={onResetSearch}
        filteredOptions={filteredOptions}
        showStatus={showStatus}
        showGroup={showGroup}
      />
    </Select>
  )
}

/**
 * @internal Wrapper rendered inside FormItem that reads the form context to wire
 * aria-invalid / aria-describedby onto the actual SelectTrigger button.
 */
function IGRPSelectFieldWithA11y(props: React.ComponentProps<typeof IGRPSelectField>) {
  const { formItemId, formInvalid, formDescribedBy } = useFormField()
  return (
    <IGRPSelectField
      {...props}
      triggerId={formItemId}
      triggerAriaInvalid={formInvalid}
      triggerAriaDescribedBy={formDescribedBy}
    />
  )
}

/**
 * Select dropdown with optional search and grouped options. Integrates with react-hook-form.
 */
function IGRPSelect({
  options,
  placeholder: placeholderProp,
  className,
  showSearch = false,
  name,
  id,
  required,
  disabled,
  error,
  helperText,
  showStatus = false,
  value,
  onValueChange,
  label,
  labelClassName,
  showGroup = false,
  ...props
}: IGRPSelectProps) {
  const i18nDefaults = useIGRPi18n()
  const placeholder = placeholderProp ?? i18nDefaults.inputSelect.placeholder
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  const formContext = useFormContext()

  const [state, dispatch] = useReducer(selectReducer, {
    selected: value || "",
    search: "",
    isOpen: false,
  })

  // `value` is a controlled prop, so the reducer's copy is only the uncontrolled
  // fallback. Reading the reducer unconditionally made `value` write-once: it
  // seeded the initial state and every later change was ignored.
  const selectedValue = value !== undefined ? value : state.selected

  const optionsMap = useMemo(() => new Map(options.map((opt) => [opt.value, opt])), [options])

  // Folded once per `options`, not once per label per keystroke.
  const foldedLabels = useMemo(() => options.map(({ label }) => foldSearch(label)), [options])
  const normalizedSearch = foldSearch(state.search.trim())
  const filteredOptions = useMemo(
    () => options.filter((_, i) => foldedLabels[i]?.includes(normalizedSearch)),
    [options, foldedLabels, normalizedSearch]
  )

  /**
   * Resolves a value to its option label.
   *
   * In form mode the caller passes `field.value` straight from the render prop.
   * This used to read `formContext.getValues(fieldName)` inside a `useMemo` that
   * did not depend on the form value — `getValues` is not reactive, so
   * `setValue()` moved the form on while the trigger kept the old label.
   */
  const labelFor = useCallback((val: string) => (val ? optionsMap.get(val)?.label || val : ""), [optionsMap])

  const selectedLabel = labelFor(selectedValue)

  const handleChange = useCallback(
    (val: string) => {
      if (val !== state.selected) {
        dispatch({ type: "SET_SELECTED", payload: val })
      }
      if (val !== selectedValue) {
        onValueChange?.(val)
      }
    },
    [state.selected, selectedValue, onValueChange]
  )

  // A caller `onOpenChange` runs after the open-state dispatch, never instead of it.
  // The Root renders no element, so the accessible name goes to the trigger.
  const {
    onOpenChange: callerOnOpenChange,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    ...selectRootProps
  } = props

  useEffect(() => {
    if (process.env.NODE_ENV === "production" || label || ariaLabel || ariaLabelledby) return
    console.warn("IGRPSelect: no label, aria-label or aria-labelledby; the trigger has no accessible name.")
  }, [label, ariaLabel, ariaLabelledby])
  const handleOpenChange = (open: boolean) => {
    dispatch({ type: "SET_OPEN", payload: open })
    callerOnOpenChange?.(open)
  }

  const selectFieldProps = {
    onOpenChange: handleOpenChange,
    disabled,
    options,
    placeholder,
    isOpen: state.isOpen,
    label: selectedLabel,
    showSearch,
    search: state.search,
    setSearch: (val: SetStateAction<string>) =>
      dispatch({
        type: "SET_SEARCH",
        payload: typeof val === "function" ? (val as (prev: string) => string)(state.search) : val,
      }),
    onResetSearch: () => dispatch({ type: "RESET_SEARCH" }),
    filteredOptions,
    showStatus,
    showGroup,
    className,
    triggerAriaRequired: required,
    triggerAriaLabel: ariaLabel,
    triggerAriaLabelledby: ariaLabelledby,
    ...selectRootProps,
  }

  if (!formContext) {
    return (
      <Field className={className} data-invalid={error ? true : undefined}>
        <IGRPLabel id={fieldId} className={labelClassName} required={required} label={label} />

        <div className={cn("relative")}>
          <IGRPSelectField
            {...selectFieldProps}
            value={selectedValue}
            onChange={handleChange}
            triggerId={fieldId}
            triggerAriaInvalid={!!error}
            triggerAriaDescribedBy={error ? `${fieldId}-error` : helperText ? `${fieldId}-helper` : undefined}
          />
        </div>

        {helperText && !error && <FieldDescription id={`${fieldId}-helper`}>{helperText}</FieldDescription>}

        {error && (
          <p id={`${fieldId}-error`} className={cn("mt-1 text-xs text-destructive")} role="alert">
            {error}
          </p>
        )}
      </Field>
    )
  }

  return (
    <FormField
      control={formContext.control}
      name={fieldName}
      render={({ field, fieldState }) => (
        <FormItem className={cn(className)}>
          {label && (
            <FormLabel id={`${fieldId}-label`} className={cn(labelClassName)}>
              {label}
              {required && <IGRPRequiredMark />}
            </FormLabel>
          )}
          <FormControl>
            <IGRPSelectFieldWithA11y
              {...selectFieldProps}
              value={field.value ?? ""}
              label={labelFor(field.value ?? "")}
              onChange={(val) => {
                field.onChange(val)
                handleChange(val)
              }}
              // Closing the dropdown is this control's blur: it marks the field
              // touched, which `mode: "onBlur"` / `"onTouched"` validate on.
              onOpenChange={(open) => {
                handleOpenChange(open)
                if (!open) field.onBlur()
              }}
              triggerRef={field.ref}
              triggerAriaLabelledby={ariaLabelledby ?? (label ? `${fieldId}-label` : undefined)}
            />
          </FormControl>

          {helperText && !fieldState.error && !error && <FormDescription>{helperText}</FormDescription>}
          <FormMessage className={cn("text-xs")} message={error} />
        </FormItem>
      )}
    />
  )
}

const IGRPSelectSearch = memo(
  ({
    search,
    setSearch,
    onResetSearch,
  }: {
    search: string
    setSearch: Dispatch<SetStateAction<string>>
    onResetSearch: () => void
  }) => {
    const i18n = useIGRPi18n()

    /**
     * Radix Select runs a typeahead on printable keys and pulls focus back to the
     * matching item, so only the first character ever reached this input — the
     * rest moved the highlight instead. Swallow the keys that mean "typing" and
     * let navigation keys (Escape, Tab, Enter, arrows) bubble to Radix.
     */
    const stopTypeaheadKeys = (event: React.KeyboardEvent<HTMLInputElement>) => {
      const isNavigationKey =
        event.key === "Escape" ||
        event.key === "Tab" ||
        event.key === "Enter" ||
        event.key === "ArrowUp" ||
        event.key === "ArrowDown"

      if (!isNavigationKey) event.stopPropagation()
    }

    return (
      <div className={cn("mb-2 flex items-center gap-2 border-b pb-3")}>
        <div className={cn("relative flex-1")}>
          <IGRPIcon
            iconName="Search"
            className={cn("absolute top-1/2 left-2 size-3 -translate-y-1/2 text-muted-foreground")}
          />
          <Input
            type="text"
            className={cn("h-8 pl-7 text-sm")}
            placeholder={i18n.inputSelect.searchPlaceholder}
            aria-label={i18n.inputSelect.searchLabel}
            value={search}
            onChange={(e) => setSearch(e.target.value.trimStart())}
            onKeyDown={stopTypeaheadKeys}
          />
        </div>
        {search && (
          <IGRPButton
            onClick={onResetSearch}
            aria-label={i18n.inputSelect.clearSearch}
            variant="ghost"
            size="icon"
            className={cn("size-8 p-0")}
            iconName="X"
          />
        )}
      </div>
    )
  }
)

const IGRPSelectItem = memo(({ item, showStatus }: { item: IGRPOptionsProps; showStatus: boolean }) => (
  <SelectItem value={String(item.value)} className={cn("flex items-center gap-2 truncate")}>
    <div className={cn("flex w-full items-center gap-2")}>
      {showStatus && <Circle className={cn("size-2 fill-current", igrpColorText(item.status || "primary"))} />}
      {showStatus && item.statusLabel && <span className="sr-only">{item.statusLabel}: </span>}
      {item.image && (
        <Image
          className={cn("size-5 rounded")}
          src={item.image || "/placeholder.svg"}
          // Decorative: item.label is rendered as text immediately after this.
          alt=""
          width={20}
          height={20}
        />
      )}
      <div className={cn("flex flex-col")}>
        <span>{item.label}</span>
        {item.description && <span className={cn("text-xs text-muted-foreground")}>{item.description}</span>}
      </div>
    </div>
  </SelectItem>
))

const IGRPSelectContent = memo(
  ({
    showSearch,
    search,
    setSearch,
    onResetSearch,
    filteredOptions,
    showStatus,
    showGroup,
  }: {
    showSearch: boolean
    search: string
    setSearch: Dispatch<SetStateAction<string>>
    onResetSearch: () => void
    filteredOptions: IGRPOptionsProps[]
    showStatus: boolean
    showGroup: boolean
  }) => {
    const i18n = useIGRPi18n()
    // One pass, in first-seen group order; filtering per group was O(groups × options) per keystroke.
    const groups = useMemo(() => {
      const byGroup = new Map<string, IGRPOptionsProps[]>()
      for (const opt of filteredOptions) {
        // Ungrouped options go under "other", like IGRPCombobox; skipping them hid them.
        const group = opt.group || i18n.combobox.otherGroup
        const list = byGroup.get(group)
        if (list) list.push(opt)
        else byGroup.set(group, [opt])
      }
      return Array.from(byGroup)
    }, [filteredOptions, i18n.combobox.otherGroup])

    return (
      <SelectContent className={cn("max-h-[300px] overflow-y-auto")}>
        {showSearch && <IGRPSelectSearch search={search} setSearch={setSearch} onResetSearch={onResetSearch} />}
        {filteredOptions.length === 0 && (
          <p className={cn("px-2 py-1.5 text-sm text-muted-foreground")}>{i18n.multiSelect.notFound}</p>
        )}
        {showGroup && groups.length > 0
          ? groups.map(([group, groupOptions]) => (
              <Fragment key={group}>
                <SelectGroup>
                  <SelectLabel className={cn("px-2 text-xs text-muted-foreground")}>{group}</SelectLabel>
                  {groupOptions.map((opt) => (
                    <IGRPSelectItem key={opt.value} item={opt} showStatus={showStatus} />
                  ))}
                </SelectGroup>
              </Fragment>
            ))
          : filteredOptions.map((opt) => <IGRPSelectItem key={opt.value} item={opt} showStatus={showStatus} />)}
      </SelectContent>
    )
  }
)

const IGRPSelectTrigger = ({
  value,
  options,
  placeholder,
  showStatus,
  label,
  className,
  triggerId,
  triggerAriaLabel,
  triggerAriaLabelledby,
  triggerAriaInvalid,
  triggerAriaDescribedBy,
  triggerAriaRequired,
  triggerRef,
}: {
  value: string
  options: IGRPOptionsProps[]
  placeholder: string
  showStatus: boolean
  label: string
  isOpen: boolean
  className?: string
  triggerId?: string
  triggerAriaLabel?: string
  triggerAriaLabelledby?: string
  triggerAriaInvalid?: boolean
  triggerAriaDescribedBy?: string
  triggerAriaRequired?: boolean
  triggerRef?: React.Ref<HTMLButtonElement>
}) => (
  <SelectTrigger
    ref={triggerRef}
    id={triggerId}
    aria-label={triggerAriaLabel}
    aria-labelledby={triggerAriaLabelledby}
    aria-invalid={triggerAriaInvalid || undefined}
    aria-describedby={triggerAriaDescribedBy}
    aria-required={triggerAriaRequired || undefined}
    className={cn("w-full", className)}
  >
    <SelectValue placeholder={placeholder} className={cn("w-full")}>
      <div className={cn("flex w-full items-center gap-2 truncate")}>
        {showStatus && (
          <Circle
            className={cn(
              "size-2 fill-current",
              igrpColorText(options.find((o) => o.value === value)?.status || "primary")
            )}
          />
        )}
        {showStatus && options.find((o) => o.value === value)?.statusLabel && (
          <span className="sr-only">{options.find((o) => o.value === value)?.statusLabel}: </span>
        )}
        {label}
      </div>
    </SelectValue>
  </SelectTrigger>
)

export { IGRPSelect, type IGRPSelectProps }
