"use client"

import { useCallback, use, useEffect, useId, useMemo, useRef, useState } from "react"
import { useFieldArray, useFormContext, useWatch } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { type IGRPBaseAttributes } from "../../../types.js"

import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "../../primitives/accordion.js"
import { Button } from "../../primitives/button.js"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../primitives/card.js"
import { IGRPBadge, type IGRPBadgeProps } from "../badge.js"
import { IGRPIcon, type IGRPIconName } from "../icon/index.js"
import { IGRPAlertDialog } from "../alert-dialog.js"
import { IGRPFormContext } from "./form-context.js"

const ACCORDION_ITEM_PREFIX = "item-"

type RemoveBehavior = "direct" | "confirm"

const getAccordionValue = (index: number) => `${ACCORDION_ITEM_PREFIX}${index}`
const parseAccordionIndex = (value: string) => parseInt(value.replace(ACCORDION_ITEM_PREFIX, ""), 10)

/** Map openItems after an item is removed at removedIndex */
const mapOpenItemsAfterRemove = (openItems: string[], removedIndex: number): string[] =>
  openItems
    .filter((v) => parseAccordionIndex(v) !== removedIndex)
    .map((v) => {
      const idx = parseAccordionIndex(v)
      return idx > removedIndex ? getAccordionValue(idx - 1) : v
    })

/**
 * Props for the IGRPFormList component.
 * Works in form mode (inside IGRPForm) or standalone mode (controlled value/onChange).
 * @see IGRPFormList
 */
interface IGRPFormListProps<TItem>
  extends
    Omit<IGRPBaseAttributes, "iconPlacement" | "helperText">,
    Partial<Pick<IGRPBadgeProps, "variant" | "color" | "dot" | "badgeClassName">> {
  id: string
  defaultItem?: TItem
  description?: string
  /**
   * Renders one item's body.
   *
   * The third argument is only supplied in **standalone mode** (`value`/`onChange`),
   * where this component owns the item array. In form mode it is `undefined` by
   * design: react-hook-form owns the values, and item fields write to the form
   * through their own `name` — writing twice would fight the field array.
   */
  renderItem: (item: TItem, index: number, onChange?: (item: TItem) => void) => React.ReactNode
  computeLabel?: (item: TItem, index: number) => string
  badgeValue?: string
  className?: string
  cardHeaderClassName?: string
  cardContentClassName?: string
  addButtonLabel?: string
  addButtonIconName?: IGRPIconName | string
  addButtonClassName?: string
  badgeClassName?: string
  allowEmpty?: boolean
  /** When true, multiple items can be expanded at once. When false, opening one closes the others (default). */
  allowMultipleOpen?: boolean
  renderRemoveAction?: (params: {
    index: number
    ariaLabel: string
    onRemove: () => void
    onTriggerClick: (e: React.MouseEvent<HTMLElement>) => void
  }) => React.ReactNode
  /** Called when an item is removed. With `removeBehavior="confirm"`, only after the user confirms. */
  onItemRemove?: (item: TItem, index: number) => void
  /** `"confirm"` asks in an `IGRPAlertDialog` before removing a row. Default `"direct"`. */
  removeBehavior?: RemoveBehavior
  /** Title of the remove confirmation. Defaults to the catalog's `formList.removeDialogTitle`. */
  removeDialogTitle?: string
  /** Description of the remove confirmation. Defaults to the catalog's `formList.removeDialogDescription`. */
  removeDialogDescription?: string
  /** Cancel label of the remove confirmation. Defaults to the catalog's `alertDialog.cancel`. */
  removeDialogCancelLabel?: string
  /** Confirm label of the remove confirmation. Defaults to the catalog's `formList.removeDialogConfirm`. */
  removeDialogConfirmLabel?: string

  /**
   * `"form"` binds to the enclosing `IGRPForm` by `name`; `"standalone"` keeps the
   * items in this component (`value` / `defaultValue` / `onChange`), even inside a
   * form. Defaults to `"form"` inside `IGRPForm` or any react-hook-form `FormProvider`, `"standalone"` outside one.
   * An explicit `"form"` outside an `IGRPForm` has no form to bind to, so it falls
   * back to standalone (with a dev warning).
   */
  mode?: "form" | "standalone"
  /** Controlled items. Standalone mode only — ignored (with a dev warning) in form mode. */
  value?: TItem[]
  /** Initial items when uncontrolled. Standalone mode only. */
  defaultValue?: TItem[]
  /** Called with the new items. Standalone mode only — ignored (with a dev warning) in form mode. */
  onChange?: (items: TItem[]) => void
}

/** @internal Layout props for FormListLayout. */
type FormListLayoutProps<TItem> = {
  groupId: string
  className?: string
  cardHeaderClassName?: string
  cardContentClassName?: string
  label?: string
  labelClassName?: string
  description?: string
  showIcon?: boolean
  iconName?: IGRPIconName | string
  iconClassName?: string
  iconSize?: IGRPBaseAttributes["iconSize"]
  badgeValue?: string
  variant?: IGRPBadgeProps["variant"]
  color?: IGRPBadgeProps["color"]
  dot?: boolean
  badgeClassName?: string
  items: TItem[]
  itemKeys?: string[]
  computeLabel?: (item: TItem, index: number) => string
  renderItem: (item: TItem, index: number, onChange?: (item: TItem) => void) => React.ReactNode
  allowEmpty: boolean
  allowMultipleOpen?: boolean
  removeBehavior?: RemoveBehavior
  removeDialogTitle?: string
  removeDialogDescription?: string
  removeDialogCancelLabel?: string
  removeDialogConfirmLabel?: string
  renderRemoveAction?: (params: {
    index: number
    ariaLabel: string
    onRemove: () => void
    onTriggerClick: (e: React.MouseEvent<HTMLElement>) => void
  }) => React.ReactNode
  /** Returns `false` when the row was not removed. */
  onRemove?: (index: number) => boolean | void
  openItem?: string
  openItems?: string[]
  /** `null` means the user collapsed everything; `string` is the newly opened item. */
  onOpenChange: (value: string | null) => void
  onOpenItemsChange?: (value: string[]) => void
  addButtonLabel?: string
  addButtonIconName?: IGRPIconName | string
  addButtonClassName?: string
  onAdd?: () => void
  addDisabled?: boolean
  onItemChangeFactory?: (index: number) => ((item: TItem) => void) | undefined
  /** Form mode: the form path of item `index`. Each item then watches only its own path. */
  itemName?: (index: number) => string
  disabled?: boolean
  ref?: React.Ref<HTMLDivElement>
}

/** @internal Card header for form list. */
function FormListHeader({
  label,
  labelClassName,
  description,
  showIcon,
  iconName,
  iconClassName,
  iconSize,
  badgeValue,
  variant,
  color,
  dot,
  badgeClassName,
  cardHeaderClassName,
}: Pick<
  FormListLayoutProps<unknown>,
  | "label"
  | "labelClassName"
  | "description"
  | "showIcon"
  | "iconName"
  | "iconClassName"
  | "iconSize"
  | "badgeValue"
  | "variant"
  | "color"
  | "dot"
  | "badgeClassName"
  | "cardHeaderClassName"
>) {
  return (
    <CardHeader
      className={cn(
        "flex flex-row items-center justify-between gap-2 border-b px-4 py-4 [.border-b]:pb-4",
        cardHeaderClassName
      )}
    >
      <div className={cn("flex items-center gap-2")}>
        {showIcon && iconName && (
          <IGRPIcon iconName={iconName} size={iconSize} className={cn("size-4 text-muted-foreground", iconClassName)} />
        )}
        <div>
          <CardTitle className={cn("text-sm font-medium", labelClassName)}>{label}</CardTitle>
          {description && <CardDescription className={cn("text-xs")}>{description}</CardDescription>}
        </div>
      </div>
      {badgeValue && (
        <IGRPBadge variant={variant} color={color} dot={dot} badgeClassName={badgeClassName}>
          {badgeValue}
        </IGRPBadge>
      )}
    </CardHeader>
  )
}

/** @internal Wrapper to avoid inline render in render. */
function FormListItemContent<TItem>({
  item,
  index,
  renderItem,
  onItemChange,
}: {
  item: TItem
  index: number
  renderItem: (item: TItem, index: number, onChange?: (item: TItem) => void) => React.ReactNode
  onItemChange?: (item: TItem) => void
}) {
  return <>{renderItem(item, index, onItemChange)}</>
}

/** @internal Add item button. */
function FormListAddButton({
  onAdd,
  disabled,
  addButtonIconName,
  addButtonLabel,
  addButtonClassName,
}: Pick<FormListLayoutProps<unknown>, "onAdd" | "addButtonIconName" | "addButtonLabel" | "addButtonClassName"> & {
  disabled?: boolean
}) {
  const i18n = useIGRPi18n()

  return (
    <div className="flex justify-center">
      <Button
        type="button"
        variant="outline"
        onClick={onAdd}
        disabled={disabled}
        className={addButtonClassName}
        data-add-item
      >
        <IGRPIcon iconName={addButtonIconName ?? "Plus"} className={cn("mr-1 size-4")} strokeWidth={2} />
        <span>{addButtonLabel ?? i18n.formList.addItem}</span>
      </Button>
    </div>
  )
}

type FormListItemProps<TItem> = {
  item: TItem
  index: number
  computeLabel?: (item: TItem, index: number) => string
  renderItem: (item: TItem, index: number, onChange?: (item: TItem) => void) => React.ReactNode
  renderRemoveAction?: FormListLayoutProps<TItem>["renderRemoveAction"]
  /** Set only when the item may be removed. Receives the element that asked, for focus return. */
  onRemove?: (opener?: unknown) => void
  onItemChange?: (item: TItem) => void
}

/** @internal One accordion item: label, remove action and content. */
function FormListItem<TItem>({
  item,
  index,
  computeLabel,
  renderItem,
  renderRemoveAction,
  onRemove,
  onItemChange,
}: FormListItemProps<TItem>) {
  const i18n = useIGRPi18n()
  const labelValue = computeLabel?.(item, index) ?? ""
  const onItemRemove = onRemove
  const removeAriaLabel = igrpFormatMessage(i18n.formList.removeItem, { index: index + 1 })
  const onRemoveTriggerClick = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation()
  }

  return (
    <AccordionItem value={getAccordionValue(index)} className="mb-4 rounded-sm border last:border-b">
      <div data-form-list-item-header className="flex items-center justify-between gap-2 px-4">
        <div className="flex-1">
          <AccordionTrigger
            className={cn("hover:no-underline", computeLabel ? "py-4" : "py-2")}
            showIcon
            iconPlacement="end"
          >
            <span className="text-sm font-medium">
              {labelValue || (
                <span className="sr-only">{igrpFormatMessage(i18n.formList.item, { index: index + 1 })}</span>
              )}
            </span>
          </AccordionTrigger>
        </div>

        {onItemRemove &&
          (renderRemoveAction ? (
            renderRemoveAction({
              index,
              ariaLabel: removeAriaLabel,
              onRemove: onItemRemove,
              onTriggerClick: onRemoveTriggerClick,
            })
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={(e) => {
                onRemoveTriggerClick(e)
                onItemRemove(e.currentTarget)
              }}
              className="size-7 shrink-0 p-0 hover:text-destructive"
              aria-label={removeAriaLabel}
            >
              <IGRPIcon iconName="Trash2" />
            </Button>
          ))}
      </div>

      <AccordionContent className={cn("p-4")}>
        <FormListItemContent item={item} index={index} renderItem={renderItem} onItemChange={onItemChange} />
      </AccordionContent>
    </AccordionItem>
  )
}

/**
 * @internal Form mode: watches only this item's path, so a keystroke re-renders
 * the item being edited, not the whole list. `renderItem` and `computeLabel`
 * still receive the live item; `item` (the `defaultItem`) is the fallback.
 */
function FormListWatchedItem<TItem>({ name, item, ...rest }: FormListItemProps<TItem> & { name: string }) {
  const live = useWatch({ name }) as TItem | undefined
  return <FormListItem item={live ?? item} {...rest} />
}

function FormListLayout<TItem>({
  groupId,
  className,
  cardHeaderClassName,
  cardContentClassName,
  label,
  labelClassName,
  description,
  showIcon,
  iconName,
  iconClassName,
  iconSize,
  badgeValue,
  variant,
  color,
  dot,
  badgeClassName,
  items,
  itemKeys,
  computeLabel,
  renderItem,
  allowEmpty,
  allowMultipleOpen = false,
  removeBehavior = "direct",
  removeDialogTitle,
  removeDialogDescription,
  removeDialogCancelLabel,
  removeDialogConfirmLabel,
  renderRemoveAction,
  onRemove,
  openItem,
  openItems,
  onOpenChange,
  onOpenItemsChange,
  addButtonLabel,
  addButtonIconName,
  addButtonClassName,
  onAdd,
  addDisabled,
  onItemChangeFactory,
  itemName,
  disabled,
  ref,
}: FormListLayoutProps<TItem>) {
  const i18n = useIGRPi18n()
  const canRemove = (items.length > 1 || allowEmpty) && !!onRemove && !disabled
  const getItemKey = (index: number) => itemKeys?.[index] ?? `${ACCORDION_ITEM_PREFIX}${index}`

  // Row waiting for the user to confirm its removal (`removeBehavior="confirm"`).
  // `opener` is the remove button that asked: the dialog has no trigger, so Radix would drop focus to <body>
  // when it closes. Kept after closing, and cleared when the row is removed.
  const [confirm, setConfirm] = useState<{
    index: number
    label: string
    opener: HTMLElement | null
    open: boolean
  } | null>(null)
  const [announcement, setAnnouncement] = useState("")
  // Position of the removed row: focus goes to the remove button of the row before, else of the row now there,
  // else the add button (board «Formulário»).
  // A fresh object per removal, so removing at the same position twice still moves focus.
  const [focusAfterRemove, setFocusAfterRemove] = useState<{ index: number } | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!focusAfterRemove) return
    const { index } = focusAfterRemove
    const headers = contentRef.current?.querySelectorAll<HTMLElement>("[data-form-list-item-header]") ?? []
    const row = headers[index - 1] ?? headers[index]
    // The row's remove action (default or custom: its button that is not the trigger); the trigger when the
    // last row left cannot be removed.
    const target =
      row?.querySelector<HTMLElement>('button:not([data-slot="accordion-trigger"])') ??
      row?.querySelector<HTMLElement>('[data-slot="accordion-trigger"]') ??
      contentRef.current?.querySelector<HTMLElement>("[data-add-item]")
    target?.focus()
  }, [focusAfterRemove])

  // Closed without removing (Cancel, Escape): focus goes back to the button that asked.
  useEffect(() => {
    if (confirm && !confirm.open) confirm.opener?.focus()
  }, [confirm])

  const labelAt = (index: number) =>
    computeLabel?.(items[index] as TItem, index) || igrpFormatMessage(i18n.formList.item, { index: index + 1 })

  const removeAt = (index: number) => {
    if (!onRemove) return
    const label = labelAt(index)
    if (onRemove(index) === false) return false
    setAnnouncement(igrpFormatMessage(i18n.formList.removed, { label }))
    setFocusAfterRemove({ index })
    return true
  }

  const accordionItems = items.map((item, index) => {
    const itemProps: FormListItemProps<TItem> = {
      item,
      index,
      computeLabel,
      renderItem,
      renderRemoveAction,
      onRemove: canRemove
        ? (opener?: unknown) => {
            if (removeBehavior !== "confirm") return void removeAt(index)
            // A custom remove action may call it with nothing or an event: then the focused element is the one pressed.
            const focused = opener instanceof HTMLElement ? opener : document.activeElement
            setConfirm({
              index,
              label: labelAt(index),
              opener: focused instanceof HTMLElement ? focused : null,
              open: true,
            })
          }
        : undefined,
      onItemChange: onItemChangeFactory?.(index),
    }
    const key = getItemKey(index)
    return itemName ? (
      <FormListWatchedItem key={key} name={itemName(index)} {...itemProps} />
    ) : (
      <FormListItem key={key} {...itemProps} />
    )
  })

  return (
    <Card className={cn("gap-0 rounded-lg py-0 shadow-sm", className)} id={groupId} ref={ref}>
      <FormListHeader
        label={label}
        labelClassName={labelClassName}
        description={description}
        showIcon={showIcon}
        iconName={iconName}
        iconClassName={iconClassName}
        iconSize={iconSize}
        badgeValue={badgeValue}
        variant={variant}
        color={color}
        dot={dot}
        badgeClassName={badgeClassName}
        cardHeaderClassName={cardHeaderClassName}
      />

      <CardContent className={cn("p-4", cardContentClassName)} ref={contentRef}>
        {allowMultipleOpen ? (
          <Accordion
            type="multiple"
            value={openItems ?? []}
            onValueChange={(value) => onOpenItemsChange?.(value)}
            className="w-full"
          >
            {accordionItems}
          </Accordion>
        ) : (
          <Accordion
            type="single"
            collapsible
            value={openItem ?? ""}
            onValueChange={(value) => onOpenChange(value || null)}
            className="w-full"
          >
            {accordionItems}
          </Accordion>
        )}

        <FormListAddButton
          onAdd={onAdd}
          disabled={addDisabled || disabled || !onAdd}
          addButtonIconName={addButtonIconName}
          addButtonLabel={addButtonLabel}
          addButtonClassName={addButtonClassName}
        />
        <div role="status" className="sr-only">
          {announcement}
        </div>
        {removeBehavior === "confirm" && (
          <IGRPAlertDialog
            open={!!confirm?.open}
            onOpenChange={(open) => !open && setConfirm((c) => c && { ...c, open: false })}
            variant="destructive"
            title={
              removeDialogTitle ?? igrpFormatMessage(i18n.formList.removeDialogTitle, { label: confirm?.label ?? "" })
            }
            description={removeDialogDescription ?? i18n.formList.removeDialogDescription}
            cancelLabel={removeDialogCancelLabel}
            actionLabel={removeDialogConfirmLabel ?? i18n.formList.removeDialogConfirm}
            onAction={() => {
              if (confirm?.open && removeAt(confirm.index)) setConfirm((c) => c && { ...c, opener: null })
            }}
          />
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Dynamic list of items with add/remove, accordion UI, and optional form integration.
 * Inside `IGRPForm` it binds to the form by `name` (form mode); outside it is
 * driven by `value` / `defaultValue` / `onChange` (standalone mode). Pass
 * `mode="standalone"` to keep a list local to the component inside a form.
 */
function IGRPFormList<TItem>({
  id,
  name,
  mode,
  iconName = "",
  showIcon = true,
  dot = false,
  value,
  defaultValue,
  onChange,
  ...rest
}: IGRPFormListProps<TItem> & { ref?: React.Ref<HTMLDivElement> }) {
  const _id = useId()
  const groupId = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  // Detect the form the way every other field does: any FormProvider, not only IGRPForm.
  const formContext = useFormContext()
  // Form mode needs the react-hook-form context, so an explicit `mode="form"` outside a form still runs standalone.
  const isFormMode = (mode ?? (formContext ? "form" : "standalone")) === "form" && !!formContext
  const hasStandaloneProps = value !== undefined || defaultValue !== undefined || onChange !== undefined

  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !isFormMode || !hasStandaloneProps) return
    console.warn(
      `IGRPFormList "${groupId}": value/defaultValue/onChange are ignored inside IGRPForm, which owns the items. Pass mode="standalone" to drive the list yourself.`
    )
  }, [isFormMode, hasStandaloneProps, groupId])

  const formModeWithoutForm = mode === "form" && !formContext
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !formModeWithoutForm) return
    console.warn(
      `IGRPFormList "${groupId}": mode="form" needs an enclosing IGRPForm; running standalone (value/defaultValue/onChange).`
    )
  }, [formModeWithoutForm, groupId])

  const shared = { ...rest, groupId, iconName, showIcon, dot }

  if (isFormMode) return <FormListFormMode {...shared} fieldId={fieldId} />

  return (
    <FormListStandaloneMode
      {...shared}
      groupId={fieldId}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
    />
  )
}

/** @internal Form list when used inside IGRPForm (useFieldArray). */
function FormListFormMode<TItem>({
  groupId,
  fieldId,
  defaultItem,
  description,
  renderItem,
  computeLabel,
  badgeValue,
  className,
  cardHeaderClassName,
  cardContentClassName,
  label,
  labelClassName,
  iconName,
  iconClassName,
  iconSize,
  showIcon,
  dot,
  variant,
  color,
  badgeClassName,
  addButtonLabel,
  addButtonIconName = "Plus",
  addButtonClassName,
  allowEmpty = false,
  allowMultipleOpen = false,
  removeBehavior,
  removeDialogTitle,
  removeDialogDescription,
  removeDialogCancelLabel,
  removeDialogConfirmLabel,
  renderRemoveAction,
  onItemRemove,
  ref,
}: Omit<IGRPFormListProps<TItem>, "value" | "defaultValue" | "onChange" | "id" | "name" | "mode"> & {
  groupId: string
  fieldId: string
  ref?: React.Ref<HTMLDivElement>
}) {
  const form = useFormContext()
  // IGRPForm's `disabled` prop, else a plain FormProvider's `useForm({ disabled })`.
  const disabled = use(IGRPFormContext)?.disabled ?? form.formState.disabled

  const { fields, append, remove } = useFieldArray({ name: groupId })
  const appendRef = useRef(append)
  const getValuesRef = useRef(form?.getValues)

  // `undefined` = the user has not touched the accordion yet (fall back to the
  // first item). `null` = the user explicitly collapsed everything. Collapsing
  // used to be indistinguishable from "untouched", so item 0 sprang back open.
  const [userOpenItem, setUserOpenItem] = useState<string | null | undefined>(undefined)
  const [userOpenItems, setUserOpenItems] = useState<string[] | undefined>(undefined)

  useEffect(() => {
    appendRef.current = append
    getValuesRef.current = form?.getValues
  })

  // Seed one item when the list would otherwise be empty and allowEmpty is off.
  //
  // The guard reads the *live* form value rather than the `fields` snapshot closed
  // over by this render. `fields` is React state and lags the underlying array, so a
  // second invocation of this effect against the same render (React StrictMode's
  // double-invoke in dev, or any re-run before the field-array state flushes) would
  // still see `fields.length === 0` and append a duplicate — producing two rows where
  // exactly one was expected. `getValues` reflects the append immediately, so the
  // second invocation short-circuits.
  useEffect(() => {
    if (allowEmpty || defaultItem === undefined) return
    if (fields.length > 0) return

    const current = getValuesRef.current?.(groupId)
    if (Array.isArray(current) && current.length > 0) return

    appendRef.current(defaultItem)
  }, [defaultItem, fields.length, allowEmpty, groupId])

  // Derive effective open state from user selection + fields.length
  const openItem = useMemo(() => {
    if (fields.length === 0) return undefined
    if (userOpenItem === null) return undefined
    if (userOpenItem === undefined) return getAccordionValue(0)
    const idx = parseAccordionIndex(userOpenItem)
    return idx >= fields.length ? getAccordionValue(0) : userOpenItem
  }, [fields.length, userOpenItem])

  const openItems = useMemo(() => {
    if (fields.length === 0) return []
    if (userOpenItems === undefined) return [getAccordionValue(0)]
    return userOpenItems.filter((v) => parseAccordionIndex(v) < fields.length)
  }, [fields.length, userOpenItems])

  // Collapsed items are unmounted, so their errors never show: after a failed submit, open the items that have errors.
  // Adjusted during render (not in an effect) when a new submit lands.
  const { submitCount } = form.formState
  const [seenSubmitCount, setSeenSubmitCount] = useState(submitCount)
  if (submitCount !== seenSubmitCount) {
    setSeenSubmitCount(submitCount)
    const listError: unknown = form.getFieldState(groupId).error
    const withErrors = Array.isArray(listError)
      ? listError.flatMap((itemError, i) => (itemError ? [getAccordionValue(i)] : []))
      : []
    if (withErrors.length > 0) {
      if (allowMultipleOpen) {
        setUserOpenItems((prev) => [...new Set([...(prev ?? [getAccordionValue(0)]), ...withErrors])])
      } else {
        setUserOpenItem(withErrors[0])
      }
    }
  }

  const handleRemove = useCallback(
    (index: number) => {
      if (fields.length <= 1 && !allowEmpty) {
        return false
      }

      const removedValue = getAccordionValue(index)
      const wasOpen = allowMultipleOpen ? openItems.includes(removedValue) : openItem === removedValue
      const willHaveItems = fields.length > 1
      // Read at click time: the list no longer watches every item's value.
      const current = getValuesRef.current?.(groupId) as TItem[] | undefined
      const removedItem = (current?.[index] ?? defaultItem ?? ({} as TItem)) as TItem

      const cb = onItemRemove
      if (cb) {
        try {
          cb(removedItem, index)
        } catch (error) {
          console.error("IGRPFormList onItemRemove callback failed:", error)
          return false
        }
      }

      remove(index)

      if (allowMultipleOpen) {
        setUserOpenItems((prev) => mapOpenItemsAfterRemove(prev ?? [], index))
      } else if (wasOpen) {
        if (willHaveItems) {
          const newIndex = Math.max(0, index - 1)
          setUserOpenItem(getAccordionValue(newIndex))
        } else {
          setUserOpenItem(undefined)
        }
      } else if (userOpenItem) {
        const currentIndex = parseAccordionIndex(userOpenItem)
        if (index < currentIndex && currentIndex > 0) {
          setUserOpenItem(getAccordionValue(currentIndex - 1))
        }
      }
    },
    [
      remove,
      openItem,
      openItems,
      userOpenItem,
      fields.length,
      allowEmpty,
      allowMultipleOpen,
      groupId,
      defaultItem,
      onItemRemove,
    ]
  )

  return (
    <FormListLayout
      groupId={fieldId}
      className={className}
      cardHeaderClassName={cardHeaderClassName}
      cardContentClassName={cardContentClassName}
      label={label}
      labelClassName={labelClassName}
      description={description}
      showIcon={showIcon}
      iconName={iconName}
      iconClassName={iconClassName}
      iconSize={iconSize}
      badgeValue={badgeValue}
      variant={variant}
      color={color}
      dot={dot}
      badgeClassName={badgeClassName}
      // Fallbacks only: each item watches its own live value through `itemName`.
      items={fields.map(() => (defaultItem ?? ({} as TItem)) as TItem)}
      itemKeys={fields.map((field) => field.id)}
      itemName={(index) => `${groupId}.${index}`}
      computeLabel={(item, index) => computeLabel?.(item, index) ?? ""}
      renderItem={(item, index) => renderItem(item, index)}
      allowEmpty={allowEmpty}
      allowMultipleOpen={allowMultipleOpen}
      removeBehavior={removeBehavior}
      removeDialogTitle={removeDialogTitle}
      removeDialogDescription={removeDialogDescription}
      removeDialogCancelLabel={removeDialogCancelLabel}
      removeDialogConfirmLabel={removeDialogConfirmLabel}
      renderRemoveAction={renderRemoveAction}
      onRemove={handleRemove}
      openItem={allowMultipleOpen ? undefined : openItem}
      openItems={allowMultipleOpen ? openItems : undefined}
      onOpenChange={setUserOpenItem}
      onOpenItemsChange={setUserOpenItems}
      addButtonLabel={addButtonLabel}
      addButtonIconName={addButtonIconName}
      addButtonClassName={addButtonClassName}
      onAdd={
        defaultItem !== undefined
          ? () => {
              append(defaultItem)
              setUserOpenItem(getAccordionValue(fields.length))
              if (allowMultipleOpen) {
                setUserOpenItems((prev) => {
                  const newVal = getAccordionValue(fields.length)
                  const current = prev ?? []
                  return current.includes(newVal) ? current : [...current, newVal]
                })
              }
            }
          : undefined
      }
      addDisabled={defaultItem === undefined}
      disabled={disabled}
      ref={ref}
    />
  )
}

/** @internal Form list in standalone mode (controlled value/onChange). */
function FormListStandaloneMode<TItem>({
  groupId,
  defaultItem,
  description,
  renderItem,
  computeLabel,
  badgeValue,
  className,
  cardHeaderClassName,
  cardContentClassName,
  label,
  labelClassName,
  iconName,
  iconClassName,
  iconSize,
  showIcon,
  dot,
  variant,
  color,
  badgeClassName,
  addButtonLabel,
  addButtonIconName = "Plus",
  addButtonClassName,
  allowEmpty = false,
  allowMultipleOpen = false,
  removeBehavior,
  removeDialogTitle,
  removeDialogDescription,
  removeDialogCancelLabel,
  removeDialogConfirmLabel,
  renderRemoveAction,
  onItemRemove,
  value,
  defaultValue,
  onChange,
  ref,
}: Omit<IGRPFormListProps<TItem>, "name" | "id" | "mode"> & {
  groupId: string
  ref?: React.Ref<HTMLDivElement>
}) {
  const [internalItems, setInternalItems] = useState<TItem[]>(() => {
    if (value !== undefined) return []
    if (defaultValue !== undefined && defaultValue.length > 0) return defaultValue
    if (defaultItem !== undefined && !allowEmpty) return [defaultItem]
    return []
  })
  // `undefined` = the user has not touched the accordion yet (fall back to the
  // first item). `null` = the user explicitly collapsed everything. Collapsing
  // used to be indistinguishable from "untouched", so item 0 sprang back open.
  const [userOpenItem, setUserOpenItem] = useState<string | null | undefined>(undefined)
  const [userOpenItems, setUserOpenItems] = useState<string[] | undefined>(undefined)

  // Controlled: use value. Uncontrolled: use internalItems.
  const items = value ?? internalItems

  const [itemKeys, setItemKeys] = useState<string[]>(() => items.map((_, index) => `${groupId}-item-${index}`))
  // Seeded past the initial keys so a later append never collides with them.
  // Only ever advanced from an event handler, never during render.
  const keySeedRef = useRef(items.length)
  const nextItemKey = useCallback(() => `${groupId}-item-${keySeedRef.current++}`, [groupId])

  // Items can also arrive from outside (a changing `value`), so pad or trim to
  // match rather than assuming every change came through add/remove below.
  const resolvedItemKeys = useMemo(() => {
    if (itemKeys.length === items.length) return itemKeys
    const keys = itemKeys.slice(0, items.length)
    // Stored keys can already hold padded ones (a remove keeps ext-1, ext-2), so skip any taken.
    const taken = new Set(keys)
    for (let n = keys.length; keys.length < items.length; n++) {
      const key = `${groupId}-item-external-${n}`
      if (!taken.has(key)) keys.push(key)
    }
    return keys
  }, [itemKeys, items.length, groupId])

  // Bootstrap: notify parent of initial items when we seeded from defaultItem (no setState)
  const bootstrappedRef = useRef(false)
  useEffect(() => {
    if (bootstrappedRef.current) return
    if (value !== undefined) return
    if (defaultValue !== undefined && defaultValue.length > 0) return
    if (defaultItem === undefined || allowEmpty) return
    if (items.length === 0) return
    bootstrappedRef.current = true
    onChange?.([defaultItem])
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: run only on mount for initial bootstrap
  }, [])

  // Derive effective open state (no setState in effect)
  const openItem = useMemo(() => {
    if (items.length === 0) return undefined
    if (userOpenItem === null) return undefined
    if (userOpenItem === undefined) return getAccordionValue(0)
    const idx = parseAccordionIndex(userOpenItem)
    return idx >= items.length ? getAccordionValue(0) : userOpenItem
  }, [items.length, userOpenItem])

  const openItems = useMemo(() => {
    if (items.length === 0) return []
    if (userOpenItems === undefined) return [getAccordionValue(0)]
    return userOpenItems.filter((v) => parseAccordionIndex(v) < items.length)
  }, [items.length, userOpenItems])

  const handleItemChange = useCallback(
    (index: number, updatedItem: TItem) => {
      const newItems = [...items]
      newItems[index] = updatedItem
      if (value === undefined) {
        setInternalItems(newItems)
      }
      onChange?.(newItems)
    },
    [items, value, onChange]
  )

  const handleAdd = useCallback(() => {
    if (defaultItem !== undefined) {
      const newItems = [...items, defaultItem]
      // From the resolved keys: externally supplied rows only have padded keys there.
      setItemKeys([...resolvedItemKeys, nextItemKey()])
      if (value === undefined) {
        setInternalItems(newItems)
      }
      const newValue = getAccordionValue(items.length)
      if (allowMultipleOpen) {
        setUserOpenItems((prev) => ((prev ?? []).includes(newValue) ? (prev ?? []) : [...(prev ?? []), newValue]))
      } else {
        setUserOpenItem(newValue)
      }
      onChange?.(newItems)
    }
  }, [items, defaultItem, value, onChange, allowMultipleOpen, nextItemKey, resolvedItemKeys])

  const handleRemove = useCallback(
    (index: number) => {
      if (items.length > 1 || allowEmpty) {
        const removedValue = getAccordionValue(index)
        const wasOpen = allowMultipleOpen ? openItems.includes(removedValue) : openItem === removedValue
        const removedItem = items[index]

        const cb = onItemRemove
        if (removedItem !== undefined && cb) {
          try {
            cb(removedItem, index)
          } catch (error) {
            console.error("IGRPFormList onItemRemove callback failed:", error)
            return false
          }
        }

        const newItems = items.filter((_, i) => i !== index)
        setItemKeys(resolvedItemKeys.filter((_, i) => i !== index))
        if (value === undefined) {
          setInternalItems(newItems)
        }
        onChange?.(newItems)

        if (allowMultipleOpen) {
          setUserOpenItems((prev) => mapOpenItemsAfterRemove(prev ?? [], index))
        } else if (wasOpen) {
          if (newItems.length > 0) {
            const newIndex = Math.max(0, index - 1)
            setUserOpenItem(getAccordionValue(newIndex))
          } else {
            setUserOpenItem(undefined)
          }
        } else if (userOpenItem) {
          const currentIndex = parseAccordionIndex(userOpenItem)
          if (index < currentIndex && currentIndex > 0) {
            setUserOpenItem(getAccordionValue(currentIndex - 1))
          }
        }
        return true
      }
      return false
    },
    [
      items,
      value,
      onChange,
      openItem,
      openItems,
      userOpenItem,
      allowEmpty,
      allowMultipleOpen,
      onItemRemove,
      resolvedItemKeys,
    ]
  )

  return (
    <FormListLayout
      groupId={groupId}
      className={className}
      cardHeaderClassName={cardHeaderClassName}
      cardContentClassName={cardContentClassName}
      label={label}
      labelClassName={labelClassName}
      description={description}
      showIcon={showIcon}
      iconName={iconName}
      iconClassName={iconClassName}
      iconSize={iconSize}
      badgeValue={badgeValue}
      variant={variant}
      color={color}
      dot={dot}
      badgeClassName={badgeClassName}
      items={items.map((item) => (item ?? defaultItem ?? ({} as TItem)) as TItem)}
      itemKeys={resolvedItemKeys}
      computeLabel={(item, index) => computeLabel?.(item, index) ?? ""}
      renderItem={(item, index, onChange?: (value: TItem) => void) => renderItem(item, index, onChange)}
      allowEmpty={allowEmpty}
      allowMultipleOpen={allowMultipleOpen}
      removeBehavior={removeBehavior}
      removeDialogTitle={removeDialogTitle}
      removeDialogDescription={removeDialogDescription}
      removeDialogCancelLabel={removeDialogCancelLabel}
      removeDialogConfirmLabel={removeDialogConfirmLabel}
      renderRemoveAction={renderRemoveAction}
      onRemove={handleRemove}
      openItem={allowMultipleOpen ? undefined : openItem}
      openItems={allowMultipleOpen ? openItems : undefined}
      onOpenChange={setUserOpenItem}
      onOpenItemsChange={setUserOpenItems}
      addButtonLabel={addButtonLabel}
      addButtonIconName={addButtonIconName}
      addButtonClassName={addButtonClassName}
      onAdd={handleAdd}
      addDisabled={defaultItem === undefined}
      onItemChangeFactory={(index) => (updatedItem: TItem) => handleItemChange(index, updatedItem)}
      ref={ref}
    />
  )
}

IGRPFormList.displayName = "IGRPFormList"

/**
 * Props for the IGRPStandaloneList component.
 * @deprecated Use `IGRPFormListProps` with `mode="standalone"`.
 */
interface IGRPStandaloneListProps<TItem> extends Omit<
  IGRPFormListProps<TItem>,
  "name" | "defaultItem" | "renderItem" | "mode"
> {
  /** Default item for new entries. */
  defaultItem: TItem
  /** Render function for each item. */
  renderItem: (item: TItem, index: number, onChange: (item: TItem) => void) => React.ReactNode
}

const noopItemChange = () => {}

/**
 * Standalone dynamic list — always standalone, even inside `IGRPForm`.
 * Equivalent to `<IGRPFormList mode="standalone" />`.
 * @deprecated Use `<IGRPFormList mode="standalone" />`.
 */
function IGRPStandaloneList<TItem>({
  id,
  renderItem,
  ...props
}: IGRPStandaloneListProps<TItem> & { ref?: React.Ref<HTMLDivElement> }) {
  const _id = useId()

  return (
    <FormListStandaloneMode
      {...props}
      groupId={id ?? _id}
      iconName={props.iconName ?? ""}
      showIcon={props.showIcon ?? true}
      dot={props.dot ?? false}
      renderItem={(item, index, onChange) => renderItem(item, index, onChange ?? noopItemChange)}
    />
  )
}

export { IGRPFormList, type IGRPFormListProps, IGRPStandaloneList, type IGRPStandaloneListProps }
