---
'@igrp/igrp-framework-react-design-system': patch
---

New `IGRPSignInForm` and `IGRPOtpField`, the two steps of the canvas board «Iniciar sessão e código de verificação».

- `IGRPSignInForm`: username (`autocomplete="username"`) and password (`autocomplete="current-password"`), with «Mostrar» as a separate button beside the password (`aria-pressed`, `aria-controls`). `onSubmit` resolves to `{ ok: true }`, `{ error: "invalid", attemptsLeft? }` or `{ error: "locked", retryAt }`. The error shows in the card, receives focus and never names a field. On a wrong attempt the username stays and the password is cleared. While locked, «Entrar» stays `aria-disabled` until `retryAt`. `defaultUsername` prefills the username when the person comes back from the code step.
- `IGRPOtpField`: one numeric input on top of `IGRPCodeField`, never one box per digit. It submits only on «Verificar» or Enter. `onSubmit` resolves to `{ ok: true }`, `{ error: "invalid" }` or `{ error: "expired" }`. A wrong code shows its error under the field and selects the code. An expired code shows its error in the card, and «Enviar novo código» becomes the main button. After a resend, «Enviámos um novo código para …» is announced and the countdown starts again. «Entrar com outra conta» takes `switchAccountHref` or `onSwitchAccount`.
- `IGRPCodeField`: «Reenviar código» now takes the full width below 768 px (it was below 640 px).
- New catalog groups `signIn` and `otp` (pt-PT, en, fr).
