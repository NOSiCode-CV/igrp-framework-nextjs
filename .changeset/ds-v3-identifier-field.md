---
"@igrp/igrp-framework-react-design-system": patch
---

New `IGRPIdentifierField`, for a NIF, CNI, passport or residence permit number (`documentType`). The number is typed by hand in a monospaced font: NIF and CNI take digits only (`inputmode="numeric"`), passport and residence permit take letters and digits.

The "Pesquisar" button becomes active at the document's minimum (NIF 9, CNI 13, passport 9, residence permit 9). Before that it stays focusable with `aria-disabled`, and the help says how many are missing ("Faltam 4 algarismos."). The search never runs on its own, only with the button or Enter; inside a form, Enter searches instead of submitting.

The component knows no registry: the app passes `lookup(number)`, which resolves to `{ status: "found", fields }`, `{ status: "notFound" }` or `{ status: "unverified" }`. While it runs, "A pesquisar…" shows in a `role="status"` region under the field. That region then shows the confirmed data, "Por verificar" with what to do, or the error; a rejected `lookup` shows "Não foi possível pesquisar. Tente novamente.", never the service's message. Changing the number clears the result. `onResult` hands each answer to the app, so it can fill the linked fields. Without `lookup`, which the app leaves out when the person has no permission to search, there is no button.

At 375px the button moves under the field, full width. The field binds to `IGRPForm` by `name`, and takes `helperText`, `error`, `required`, and `disabled` with `disabledReason`. The `IGRPIdentifierLookup`, `IGRPIdentifierResult` and `IGRPIdentifierDocument` types are exported.
