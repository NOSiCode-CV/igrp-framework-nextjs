# 08: Formulário v3

**Data:** 19/11/2026 · **Ticket:** [08-formulario-v3.md](../tickets/08-formulario-v3.md) · **Estado:** feito na árvore de trabalho da `refactor/ds-v3`, sem commit (a onda 3 foi feita numa só sessão, a pedido da pessoa)

## O que se fez

O `IGRPForm` valida um campo quando se sai dele e, depois do primeiro erro, a cada alteração. Ao submeter com erros, mostra no topo um resumo com o número de campos a corrigir. O resumo recebe o foco e tem uma ligação por erro, que leva o foco ao campo. O `IGRPFormField` genérico reserva a linha do erro. Um `IGRPPageFooter` fixo soma a área segura do telemóvel ao padding de baixo.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/form/index.tsx` | `validationMode` passa a `onTouched`; `reValidateMode` passa a `onChange` quando não é dado; `shouldFocusError: false`; resumo de erros (`IGRPFormErrorSummary`, interno) |
| `components/horizon/form/form-field.tsx` | Linha reservada (`IGRPFieldMessageSlot`), só com rótulo |
| `components/horizon/page-footer.tsx` | `isSticky` soma `env(safe-area-inset-bottom)` ao padding de baixo |
| `i18n/strings*.ts` | `form.errorSummaryOne`, `form.errorSummaryOther` |
| `components/horizon/__tests__/form-v3.test.tsx` | 8 testes novos |
| `__tests__/form.test.tsx`, `input/__tests__/lookup.test.tsx`, `rich-text/__tests__/editor.test.tsx`, `multi-step-form/__tests__/state.test.tsx` | Ajustados ao resumo (ver abaixo) |
| `design-system-storybook/src/stories/form-v3.stories.tsx` | `Repouso`, `ErroAoSair`, `ResumoDeErros` |
| `.changeset/ds-v3-formulario-v3.md` | `patch` |

### API e comportamento

- **`validationMode`** por omissão: `onSubmit` → `onTouched`. Quem quiser o comportamento antigo passa `validationMode="onSubmit"`.
- **`reValidationMode`** por omissão: `onChange`. Antes, não o passar mandava `undefined` ao react-hook-form, que sobrepunha o valor por omissão e desligava a revalidação. Era um defeito.
- **Resumo de erros:** aparece em cada submissão com erros, como `role="region"` com o nome «Corrija n campos para continuar» (singular com 1). Recebe o foco (`tabIndex=-1`). Cada item é uma ligação com a mensagem do erro, que chama `setFocus(nome)` e centra o campo no ecrã (`scrollIntoView({ block: "center" })`), para ficar acima de uma barra fixa. A contagem acompanha as correções. Quando todos os campos ficam certos, o resumo fecha e só volta na submissão seguinte. Os erros de listas (`items.0.nome`) também entram.
- **O formulário já não leva o foco ao primeiro campo com erro** (`shouldFocusError: false`): o foco vai para o resumo, e as ligações levam ao campo.

## Decisões tomadas fora do ticket

- **O texto de cada ligação é a mensagem do erro**, sem o rótulo do campo. As mensagens seguem a R13 («Indique o nome.»), por isso dizem de que campo se trata. Assim o resumo não precisa de conhecer os rótulos.
- **Barra fixa:** o ticket fala da «barra de ações fixa» do formulário, mas o `IGRPForm` não tem uma. A barra fixa do pacote é o `IGRPPageFooter isSticky`, e foi aí que entrou a área segura. Por ser `sticky`, a barra ocupa o seu espaço no fluxo, por isso o fim do conteúdo já fica reservado e nada fica tapado. Uma app com uma barra `fixed` própria continua a ter de reservar a altura.
- **Testes antigos ajustados:**
  - o `lookup.test.tsx` deixou de esperar que o foco fosse sozinho para o campo, e passou a seguir a ligação do resumo até lá;
  - o `editor.test.tsx` fez a mesma mudança;
  - o `state.test.tsx` tinha botões sem `type` dentro do formulário, que submetiam o formulário (`type="button"`);
  - o `form.test.tsx` passou a contar a mensagem duas vezes (no campo e no resumo).
- **`errorText` e o resumo:** com `errorText`, o campo mostra esse texto, mas o resumo mostra o erro do esquema. Ficou assim (ver «O que fica para depois»).

## Verificação

Ver a secção comum em [onda-3-verificacao.md](onda-3-verificacao.md). O teste novo foi escrito antes do código: 7 dos 8 casos falharam na primeira execução.

## Revisão

Feita com a skill `ponytail-review`, e depois com o axe do Storybook, que encontrou um defeito:
- **Corrigido:** um erro posto com `setError(nome, { message })`, sem `type`, fazia o resumo descer pela mensagem letra a letra até esgotar a pilha, e o formulário deixava de se desenhar. Foi assim que falharam as stories `SelectErrorA11y` e `DatePickerErrorA11y`. Agora uma mensagem em texto basta para ser um erro, e a procura nunca entra no `ref` nem num texto. Há um teste novo para este caso.

## O que fica para depois

- **`errorText` no resumo:** um campo com `errorText` mostra no resumo o erro do esquema, e não o `errorText`. Só acontece quando a app usa as duas coisas ao mesmo tempo.
- **Ticket 21 (nota de migração):**
  - o `IGRPForm` valida ao sair do campo; `validationMode="onSubmit"` repõe o antigo;
  - a revalidação a cada alteração volta a funcionar sem `reValidationMode`;
  - ao submeter com erros, o foco vai para o resumo e não para o primeiro campo;
  - os testes das apps que procuram a mensagem de erro com `getByText` passam a encontrá-la duas vezes.
