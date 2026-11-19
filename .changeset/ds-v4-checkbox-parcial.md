---
"@igrp/igrp-framework-react-design-system": patch
---

A checkbox in the partial state (`checked="indeterminate"`) now shows a dash and fills like a checked box, instead of an empty box. Screen readers already announced it as "mixed"; that does not change.

`IGRPCheckbox` inside a form keeps the value `"indeterminate"` until the user clicks it. Before, the form binding turned it into an unchecked box.

New `igrpCheckboxParentState(children)` gives a group parent's state from its children's booleans: `true` when all are checked, `false` when none are, `"indeterminate"` otherwise. Pass it as the parent's `checked` and set every child to `value === true` in the parent's `onCheckedChange`; a click on the partial parent then checks all children, and the next click clears them.

Inside an `IGRPForm`, the form owns `IGRPCheckbox`'s value and ignores `checked`. There, build the parent with the `Checkbox` primitive, because the parent's state comes from its children and is not a form value.

The checkbox now has the fixed 4px corner (`--radius-checkbox`), and a checked box uses `--control-checked-border` for its border: `#5F86C6` in dark, so the Atlântico box stays visible against the dark card.
