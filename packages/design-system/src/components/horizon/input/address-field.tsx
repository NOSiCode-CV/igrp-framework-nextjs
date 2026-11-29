"use client"

import { useId, useState } from "react"
import { useFormContext } from "react-hook-form"

import { cn } from "../cn.js"
import { igrpFormatMessage, useIGRPi18n } from "../../../i18n/index.js"
import { Checkbox } from "../../primitives/checkbox.js"
import { Field, FieldLegend, FieldSet } from "../../primitives/field.js"
import { FormField } from "../../primitives/form.js"
import { Input } from "../../primitives/input.js"
import { Label } from "../../primitives/label.js"
import { NativeSelect, NativeSelectOption } from "../../primitives/native-select.js"
import { IGRPFieldDescription, igrpFieldDescribedBy } from "../field-description.js"
import { IGRPRequiredMark } from "../label.js"

/** One option of a level: a stable code and the name people read. */
type IGRPTerritoryOption = { value: string; label: string }
/** A municipality (concelho) and its parishes (freguesias). */
type IGRPTerritoryMunicipality = IGRPTerritoryOption & { parishes: IGRPTerritoryOption[] }
/** An island and its municipalities, as the app's territorial service gives them. */
type IGRPTerritoryIsland = IGRPTerritoryOption & { municipalities: IGRPTerritoryMunicipality[] }

/** An address in Cabo Verde by island, municipality and parish, or one abroad written freely. */
type IGRPAddress =
  | { abroad: false; island?: string; municipality?: string; parish?: string }
  | { abroad: true; country?: string; city?: string; address?: string }

/**
 * Props for the IGRPAddressField component.
 * @see IGRPAddressField
 */
interface IGRPAddressFieldProps {
  /** Islands, municipalities and parishes, from the app's territorial service. */
  territory: IGRPTerritoryIsland[]
  /** Field name; inside IGRPForm, the form value it binds to (an `IGRPAddress`). */
  name?: string
  /** HTML id attribute. */
  id?: string
  /** Legend of the group. */
  label?: string
  /** Error message for the address as a whole. */
  error?: string
  /** Whether the address is required. */
  required?: boolean
  /** Show the address as text, from the closest level to the most general. */
  readOnly?: boolean
  /** Controlled value, outside a form. */
  value?: IGRPAddress
  /** Initial value, outside a form. */
  defaultValue?: IGRPAddress
  /** Called with the whole address on each change. */
  onValueChange?: (value: IGRPAddress) => void
  /** Additional CSS classes for the wrapper. */
  className?: string
}

const EMPTY: IGRPAddress = { abroad: false }

/** The address with only the levels that exist, plus any level that is the only choice of its parent. */
function settle(
  territory: IGRPTerritoryIsland[],
  island?: string,
  municipality?: string,
  parish?: string
): IGRPAddress {
  const isle = territory.find((item) => item.value === island)
  if (!isle) return { abroad: false }
  const town = isle.municipalities.find((item) => item.value === municipality) ?? only(isle.municipalities)
  if (!town) return { abroad: false, island }
  const place = town.parishes.find((item) => item.value === parish) ?? only(town.parishes)
  return place
    ? { abroad: false, island, municipality: town.value, parish: place.value }
    : { abroad: false, island, municipality: town.value }
}

function only<T>(items: T[]): T | undefined {
  return items.length === 1 ? items[0] : undefined
}

/**
 * An address in Cabo Verde, chosen by island, municipality and parish in that order. Each level is disabled,
 * with the reason under it, until the one before is chosen; a level with a single option chooses it and says so;
 * changing a level clears the ones below. "A morada é fora de Cabo Verde" switches to country, city and a free
 * address. The lists come from the app (`territory`). Binds to IGRPForm by `name` when inside one.
 */
function IGRPAddressField({
  territory,
  name,
  id,
  label,
  error,
  required,
  readOnly = false,
  value,
  defaultValue = EMPTY,
  onValueChange,
  className,
}: IGRPAddressFieldProps) {
  const formContext = useFormContext()
  const [local, setLocal] = useState<IGRPAddress>(defaultValue)
  const _id = useId()
  const fieldName = name ?? id ?? _id
  const fieldId = id ?? name ?? _id

  if (formContext) {
    return (
      <FormField
        control={formContext.control}
        name={fieldName}
        render={({ field, fieldState }) => (
          <AddressGroup
            territory={territory}
            id={fieldId}
            name={fieldName}
            label={label}
            required={required}
            readOnly={readOnly}
            className={className}
            error={error || fieldState.error?.message}
            address={(field.value as IGRPAddress | undefined) ?? EMPTY}
            focusRef={field.ref}
            onChange={(next) => {
              field.onChange(next)
              onValueChange?.(next)
            }}
          />
        )}
      />
    )
  }

  return (
    <AddressGroup
      territory={territory}
      id={fieldId}
      name={fieldName}
      label={label}
      required={required}
      readOnly={readOnly}
      className={className}
      error={error}
      address={value ?? local}
      onChange={(next) => {
        setLocal(next)
        onValueChange?.(next)
      }}
    />
  )
}

type AddressGroupProps = Pick<
  IGRPAddressFieldProps,
  "territory" | "label" | "required" | "readOnly" | "className" | "error"
> & {
  /** Base of the element ids. */
  id: string
  /** Base of the controls' `name` attributes. */
  name: string
  address: IGRPAddress
  onChange: (address: IGRPAddress) => void
  /** The form's ref, on the first control, so the error summary can move focus there. */
  focusRef?: React.RefCallback<HTMLElement>
}

function AddressGroup({
  territory,
  id: groupId,
  name,
  label,
  required,
  readOnly,
  className,
  error,
  address,
  onChange: emitChange,
  focusRef,
}: AddressGroupProps) {
  const i18n = useIGRPi18n()
  const t = i18n.addressField
  // What each mode held when the person left it, so switching back restores it; only the active mode is emitted.
  // `emitted` is the last value this field sent: any other value came from outside (reset, resetKey, another
  // record), and what the other mode held belonged to the old one, so it is dropped.
  const [kept, setKept] = useState<{ emitted?: IGRPAddress; home?: IGRPAddress; abroad?: IGRPAddress }>({})
  const current = sameAddress(address, kept.emitted) ? kept : {}
  const onChange = (next: IGRPAddress) => {
    setKept({ ...current, emitted: next })
    emitChange(next)
  }

  const isle = address.abroad ? undefined : territory.find((item) => item.value === address.island)
  const town = address.abroad ? undefined : isle?.municipalities.find((item) => item.value === address.municipality)
  const place = address.abroad ? undefined : town?.parishes.find((item) => item.value === address.parish)

  if (readOnly) {
    const parts = address.abroad
      ? [address.address, address.city, address.country]
      : [place?.label, town?.label, isle?.label]
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        {label && <span className="text-sm font-medium">{label}</span>}
        <p className="text-sm">{parts.filter(Boolean).join(", ")}</p>
      </div>
    )
  }

  // The group's error describes every control, so each one announces it.
  const describedBy = (id: string, helperText?: string) =>
    [igrpFieldDescribedBy(id, { helperText }), error && igrpFieldDescribedBy(groupId, { error })]
      .filter(Boolean)
      .join(" ") || undefined

  const level = (
    key: "island" | "municipality" | "parish",
    options: IGRPTerritoryOption[],
    selected: string | undefined,
    lockedReason: string | undefined,
    autoChosen: string | undefined,
    choose: (code: string) => void
  ) => {
    const levelId = `${groupId}-${key}`
    const hint = lockedReason ?? autoChosen
    return (
      <Field>
        <Label htmlFor={levelId}>{t[key]}</Label>
        <NativeSelect
          ref={key === "island" ? focusRef : undefined}
          id={levelId}
          name={`${name}-${key}`}
          className={cn("w-full")}
          value={selected ?? ""}
          // Locked, but focusable, so the reason under it is reached and read.
          aria-disabled={lockedReason ? true : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(levelId, hint)}
          onChange={(event) => {
            if (!lockedReason) choose(event.target.value)
          }}
        >
          <NativeSelectOption value="">{t.choose}</NativeSelectOption>
          {!lockedReason &&
            options.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
        </NativeSelect>
        <IGRPFieldDescription id={levelId} helperText={hint} />
      </Field>
    )
  }

  const abroadId = `${groupId}-abroad`
  const free = (key: "country" | "city" | "address") => {
    const freeId = `${groupId}-${key}`
    return (
      <Field>
        <Label htmlFor={freeId}>{t[key]}</Label>
        <Input
          ref={key === "country" ? focusRef : undefined}
          id={freeId}
          name={`${name}-${key}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(freeId)}
          autoComplete={key === "country" ? "country-name" : key === "city" ? "address-level2" : "street-address"}
          value={(address.abroad && address[key]) || ""}
          onChange={(event) => address.abroad && onChange({ ...address, [key]: event.target.value })}
        />
      </Field>
    )
  }

  return (
    <FieldSet className={cn("gap-4", className)} aria-invalid={error ? true : undefined}>
      {label && (
        <FieldLegend variant="label" className="gap-0.5">
          {label}
          {required && <IGRPRequiredMark />}
        </FieldLegend>
      )}

      {address.abroad ? (
        <div className={cn("grid gap-x-4 gap-y-2 sm:grid-cols-2")}>
          {free("country")}
          {free("city")}
          <div className={cn("sm:col-span-2")}>{free("address")}</div>
        </div>
      ) : (
        <div className={cn("grid gap-x-4 gap-y-2 sm:grid-cols-3")}>
          {level("island", territory, address.island, undefined, undefined, (code) =>
            onChange(settle(territory, code))
          )}
          {level(
            "municipality",
            isle?.municipalities ?? [],
            address.municipality,
            isle ? undefined : t.needIsland,
            isle && isle.municipalities.length === 1
              ? igrpFormatMessage(t.onlyMunicipality, { island: isle.label })
              : undefined,
            (code) => onChange(settle(territory, address.island, code))
          )}
          {level(
            "parish",
            town?.parishes ?? [],
            address.parish,
            town ? undefined : t.needMunicipality,
            town && town.parishes.length === 1
              ? igrpFormatMessage(t.onlyParish, { municipality: town.label })
              : undefined,
            (code) => onChange(settle(territory, address.island, address.municipality, code))
          )}
        </div>
      )}

      <div className={cn("flex items-center gap-2")}>
        <Checkbox
          id={abroadId}
          checked={address.abroad}
          onCheckedChange={(checked) => {
            const held = { ...current, [address.abroad ? "abroad" : "home"]: address }
            const next = checked === true ? (held.abroad ?? { abroad: true }) : (held.home ?? EMPTY)
            setKept({ ...held, emitted: next })
            emitChange(next)
          }}
        />
        <Label htmlFor={abroadId}>{t.abroad}</Label>
      </div>

      {error && <IGRPFieldDescription id={groupId} error={error} reserve={false} />}
    </FieldSet>
  )
}

/** Same fields and values: a value is flat, and a form may hand back a copy of what was emitted. */
function sameAddress(a: IGRPAddress, b: IGRPAddress | undefined) {
  if (!b) return false
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  return [...keys].every((key) => a[key as keyof IGRPAddress] === b[key as keyof IGRPAddress])
}

export {
  IGRPAddressField,
  type IGRPAddressFieldProps,
  type IGRPAddress,
  type IGRPTerritoryIsland,
  type IGRPTerritoryMunicipality,
  type IGRPTerritoryOption,
}
