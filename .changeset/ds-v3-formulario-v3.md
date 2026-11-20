---
"@igrp/igrp-framework-react-design-system": patch
---

`IGRPForm` now validates a field when it loses focus, and on every change once that field has an error, so nothing turns red while someone types for the first time and the error goes away as soon as the value is right. The default `validationMode` changes from `onSubmit` to `onTouched`; pass `validationMode="onSubmit"` to keep the old behaviour. `reValidationMode` now really defaults to `onChange`: before, leaving it out switched re-validation off.

When a submit fails validation, a summary at the top of the form takes focus. It says how many fields to fix ("Corrija 2 campos para continuar") and links each error message to its field; a link moves focus to the field and scrolls it to the middle of the screen. The count follows the corrections and the summary closes when every field is right. The form no longer moves focus to the first invalid field itself. The titles come from `form.errorSummaryOne` and `form.errorSummaryOther`.

`IGRPFormField` keeps a line under the field for the error when it has a label, like the text fields.

A sticky `IGRPPageFooter` adds `env(safe-area-inset-bottom)` to its bottom padding, so its buttons stay clear of the phone's home gesture.
