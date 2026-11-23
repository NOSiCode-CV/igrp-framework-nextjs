---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
---

DS v3 P1: formulários, listas, toasts e diálogos de alerta.

- `IGRPFormList`: `removeBehavior="confirm"` abre um `IGRPAlertDialog` antes de remover a linha. O `onItemRemove` só corre depois de confirmar, e Cancelar (ou Esc) não remove nada e devolve o foco ao botão de remover. Os textos vêm de `removeDialogTitle`, `removeDialogDescription`, `removeDialogCancelLabel` e `removeDialogConfirmLabel`, que passam a estar nas props públicas. Depois de remover, o foco vai para a linha seguinte (ou a anterior, ou o botão de acrescentar) e a remoção é anunciada numa região `role="status"` com o texto do `computeLabel`.
- `IGRPForm`: quando o `onSubmit` falha, o erro global mostra a mensagem do catálogo (`form.submissionErrorFallback`), nunca o `err.message`. Tem `role="alert"` e recebe o foco, também quando a mesma mensagem se repete na falha seguinte. Um segundo envio é ignorado enquanto o primeiro corre, e o formulário volta a aceitar envios mesmo que o `onError` lance. O toast do `showToastOnError` fica aberto, como os outros erros.
- `useIGRPToast`: o erro por omissão do `promise` mostra `toast.error` do catálogo, nunca o `err.message`. Os toasts de erro e os que têm ação não fecham sozinhos, incluindo o `error` que a app dá ao `promise`. O sucesso por omissão passa a «Concluído.». Um toast sem `title` mostra a descrição, sem o título «Notificação»; sem nenhum dos dois, mostra o texto do catálogo do seu tipo.
- `IGRPToaster` passa a ter os valores por omissão: canto inferior direito, 5 s, botão de fechar, cores fortes. O `IGRPTemplateToaster` do next-ui deixa de os repetir. O botão de fechar chama-se «Fechar notificação» e a região «Notificações» (`toast.close`, `toast.region`), em vez dos nomes em inglês do sonner.
- `IGRPAlertDialog`: o botão de ação diz «Confirmar» quando a app não dá `actionLabel`. Quando a Promise do `onAction` falha, o diálogo fica aberto e mostra a mensagem do catálogo (`alertDialog.error`) num alerta, que desaparece quando o diálogo fecha, também por `open={false}` do pai. O erro já não é relançado como rejeição por tratar: vai para `reportError`, que chega aos mesmos handlers globais (`window.onerror`, Sentry, OpenTelemetry).

Migração:

- Uma app que monta o `IGRPToaster` sozinha passa a ter o botão de fechar e 5 s. Passe `closeButton={false}` ou outra `duration` para manter o que tinha. No `IGRPTemplateToaster`, o botão de fechar passa a aparecer por omissão.
- A chave `toast.title` está deprecada e já não é usada. Pode continuar a sobrepô-la, mas não tem efeito.
- «Continuar» deixa de ser o rótulo por omissão do `IGRPAlertDialog` (e das ações com confirmação da tabela). Dê o `actionLabel` que descreve a ação, por exemplo «Apagar cliente».
- Testes das apps que procuravam o `err.message` no formulário, no toast ou no diálogo passam a procurar a mensagem do catálogo. Para mostrar uma mensagem própria no formulário, chame `formRef.current.setGlobalError(mensagem)` no `onError`; no toast, passe `error` ao `promise`.
- Textos do catálogo que mudaram: `alertDialog.action`, `toast.success`, `toast.error` e `form.submissionErrorFallback`. Chaves novas: `toast.warning`, `toast.info`, `alertDialog.error`, `formList.item`, `formList.removed`, `formList.removeDialogTitle`, `formList.removeDialogConfirm`, `toast.close` e `toast.region`.
