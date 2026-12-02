---
"@igrp/igrp-framework-react-design-system": patch
---

`IGRPSwitch` accepts `onSave`, an async save that runs the moment the switch changes. While it is pending, the row is `aria-busy` and a `role="status"` line says «A guardar…». When it resolves, the line says «Preferência guardada.» and `onCheckedChange` fires. When it rejects, the switch goes back to its previous value and the row shows the reason: the rejection itself when it is a string, «Não foi possível guardar. Tente novamente.» otherwise. A controlled `checked` that the caller does not update keeps the saved value. The helper text stays visible and described next to an error. Clicks during a save are ignored. With `onSave`, the switch never binds to an enclosing form: a switch that saves on change does not belong in a form with a Save button. New i18n keys: `switch.saving`, `switch.saved`, `switch.saveFailed`.
