/**
 * State of a group's parent checkbox, from its children: checked when all
 * are, unchecked when none (or no children) are, otherwise partial.
 *
 * Pass it as the parent's `checked` and set every child to `value === true`
 * in its `onCheckedChange`: Radix turns a click on the partial parent into
 * `true`, so partial → all checked → all unchecked needs no extra logic.
 *
 * Inside an `IGRPForm` the form owns `IGRPCheckbox`'s value and ignores `checked`, so there
 * the parent is the `Checkbox` primitive (with its own `<label>`): the parent is derived from
 * the children and is not a form value of its own.
 */
export function igrpCheckboxParentState(children: readonly boolean[]): boolean | "indeterminate" {
  const checked = children.filter(Boolean).length
  if (checked === 0) return false
  return checked === children.length ? true : "indeterminate"
}
