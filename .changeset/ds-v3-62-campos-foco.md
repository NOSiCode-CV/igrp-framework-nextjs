---
'@igrp/igrp-framework-react-design-system': patch
---

Fields, focus and forms follow the canvas boards «Campo», «Foco» and «Formulário».

- New token `--focus-ring-destructive` (`outline-focus-ring-destructive`), the focus ring of an invalid control. `Input`, `Textarea`, `Checkbox`, `Switch`, `SelectTrigger`, `NativeSelect`, `RadioGroupItem`, the rich-text editor and `IGRPInputAddOn` use it. `InputGroup` turns its border and ring destructive when a child is invalid.
- `IGRPInputAddOn`: the wrapper has the `--input` edge and the 6 px control radius, and turns red on error.
- Hover: `Input`, `Textarea`, `SelectTrigger`, `NativeSelect` and `InputGroup` take the `--foreground` border, except when disabled or invalid.
- Disabled: `SelectTrigger` and `RadioGroupItem` use the muted fill and the `--border` edge instead of 50 % opacity. `Input` and `Textarea` take the `--border` edge. The `Label` turns muted inside any element with `data-disabled="true"`, and the Horizon fields set it on their `Field` or `FormItem`.
- The label stays in the foreground colour on error. `Field` and `FormLabel` no longer paint it red.
- Help and error text are 13 px with line height 1.4. The Horizon fields no longer shrink the error to `text-xs`.
- 6 px between label, control and help in `Field`, `FormItem` and `IGRPFormField`.
- Help ids are `{id}-description` (they were `{id}-helper`). Update any test or selector that reads the old id.
- A disabled field without `disabledReason` shows neither help nor error. `IGRPFieldDescription` takes `disabled`.
- Below 768 px, `SelectTrigger`, `NativeSelect`, `CommandInput` and `IGRPInputText` use 16 px text, so iOS does not zoom.
- `Menubar` has no shadow.
- `IGRPPageFooter` (sticky) and `IGRPUnsavedChangesBar` write their height to `--action-bar-h` and add it to `scroll-padding-bottom` while mounted. Their bottom padding includes the safe area.
- `IGRPForm`: the global error is an `IGRPAlert` (destructive, id `{formId}-error`) that describes the `<form>` while it shows. A «* obrigatório» legend shows before the fields when any field is required. Each link of the error summary reads «{label}: {message}» and points at the control's id.
- `IGRPFormList`: after a removal, focus goes to the previous row's remove button, else to «Adicionar». The confirmation reads «Remover {label}?» with «Pode voltar a adicioná-lo antes de guardar.», and the announcement is «{label} removido.».
- Submit buttons of `IGRPUnsavedChangesBar`, `IGRPDialogFormFooter` and `IGRPMultiStepFormSubmit` say «A guardar…» while pending, unless a label is given.
- Catalog (pt-PT, en, fr): new `form.errorSummaryItem`, `form.saving` and `formList.removeDialogDescription`; new values for `formList.removeDialogTitle` and `formList.removed`.
