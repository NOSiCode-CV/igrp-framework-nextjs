# Campos, foco e formulário

**Data:** 01/12/2026 · **Branch:** `refactor/ds-v3-62-campos-foco`, a partir da `refactor/ds-v3` · **Origem:** auditoria dos boards da página «Especificação»: `Campo`, `Foco`, `F6Foco`, `Formulário`, `Controlos` e `Densidade`.

## Mudança

### Foco e erro

- **Token novo `--focus-ring-destructive`:** vale `var(--destructive)` nos dois temas, com `--color-focus-ring-destructive` no `@theme inline`. É o anel de foco de um controlo com erro, como decidido no registo 31.
- O `aria-invalid:outline-destructive` passa a `aria-invalid:outline-focus-ring-destructive` no `Input`, no `Textarea`, na `Checkbox`, no `Switch` e no editor de texto rico.
- O `SelectTrigger`, o `NativeSelect` e o `RadioGroupItem` ganham o mesmo anel. Antes tinham só a borda.
- **`InputGroup`:** com um filho inválido, a borda e o anel ficam destrutivos (`has-[[data-slot][aria-invalid=true]]`).
- **`IGRPInputAddOn`:** o invólucro passa a ter a borda `--input` e o raio de 6 px (`rounded-control`). Com erro, a borda e o anel ficam vermelhos. Antes a borda era `--border`, abaixo de 3:1 (WCAG 1.4.11).
- **`Menubar`:** a raiz perde o `shadow-xs`.

### Campo

- **Rótulo com erro:** fica na cor do texto. O `Field` com `data-invalid` e o `FormLabel` com `data-error` deixam de pintar o rótulo de vermelho. Os atributos ficam.
- **Ajuda e erro:** 13 px com entrelinha 1,4 no `FieldDescription`, no `FieldError`, no `FormDescription` e no `FormMessage`. Os campos Horizon deixam de passar `text-xs` à mensagem de erro e à ajuda do grupo de rádios. O `IGRPSelect` sem formulário passa a usar o `FieldError`.
- **Espaço:** 6 px (`gap-1.5`) entre rótulo, controlo e ajuda no `Field` vertical, no `FormItem` e no `IGRPFormField`. O `Field` horizontal mantém os 12 px entre o controlo e o rótulo. O `--field-gap`, entre campos, não muda.
- **Id da ajuda:** `{id}-description`, como no quadro. Era `{id}-helper`. Mudou em todos os campos Horizon que geram o id.
- **Hover:** borda `--foreground` no `Input`, no `Textarea`, no `SelectTrigger`, no `NativeSelect` e no `InputGroup`, exceto se o controlo estiver desativado ou inválido.
- **Desativado:**
  - o `SelectTrigger` e o `RadioGroupItem` usam o fundo `--muted`, o texto `--muted-foreground` e a borda `--border`, sem `opacity-50`;
  - o `Input` e o `Textarea` passam à borda `--border`, também com `aria-disabled`;
  - o `Label` fica em `--muted-foreground` dentro de qualquer elemento com `data-disabled="true"` (`in-data-[disabled=true]`). O `group-data-[disabled=true]` que já existia não chegava ao `Field`, que é um grupo com nome (`group/field`);
  - os campos Horizon passam `data-disabled` ao `Field` e ao `FormItem`.
- **Desativado sem motivo:** não mostra ajuda nem erro. O `IGRPFieldDescription` e o `igrpFieldDescribedBy` aceitam `disabled`. Os campos que já passavam `disabledReason` passam também `disabled`. O `IGRPInputText` faz o mesmo dentro de um formulário.
- **Erro sem classe manual:** sai o `border-destructive` posto à mão onde o mesmo elemento já tem `aria-invalid`: checkbox e switch sem formulário, data e hora, ficheiro, seleção múltipla, área de texto e hora.
- **16 px abaixo de 768 px:** `text-base md:text-sm` no `SelectTrigger`, no `NativeSelect` e no campo do `CommandInput`. Os itens dos menus não mudam. O `IGRPInputText` deixa de forçar `text-sm` e herda o tamanho do `Input`.

### Formulário

- **Barra de ações fixa:** o `IGRPPageFooter` com `isSticky` e o `IGRPUnsavedChangesBar` escrevem a sua altura em `--action-bar-h` no `<html>` e somam-na ao `scroll-padding-bottom`. Um `ResizeObserver` mantém o valor. Ao desmontar, os dois voltam ao que eram. É o padrão do banner de ambiente, para o topo, num hook novo: `use-action-bar-height.ts`. O padding de baixo das duas barras passa a `calc(16px + env(safe-area-inset-bottom))`.
- **Erro global:** é um `IGRPAlert` destrutivo (`variant="soft"`) com o id `{formId}-error`. Enquanto aparece, o `<form>` tem `aria-describedby` para ele. Um invólucro com `tabIndex={-1}` recebe o foco depois de uma falha, porque o `IGRPAlert` não aceita `ref`.
- **Legenda «\* obrigatório»:** aparece uma vez, antes do primeiro campo. Usa a chave `form.required`, que já existia. O formulário não sabe quais campos são obrigatórios, por isso a legenda está sempre no DOM e o CSS só a mostra quando há um `[required]` ou `[aria-required=true]` no formulário. Tem `aria-hidden`, porque cada rótulo já diz «obrigatório» ao leitor de ecrã.
- **Resumo de erros:** cada ligação diz «{rótulo}: {mensagem}» (chave nova `form.errorSummaryItem`) e aponta para o id real do controlo. O rótulo é o texto visível do `<label>`, sem o asterisco e sem o texto só para leitores. Sem rótulo, fica só a mensagem.
- **`IGRPFormList`:**
  - depois de remover, o foco vai para o botão «Remover» do item anterior, senão para o do item que ficou no lugar, senão para «Adicionar»;
  - o título da confirmação é «Remover {label}?»;
  - a descrição por omissão é «Pode voltar a adicioná-lo antes de guardar.» (chave nova `formList.removeDialogDescription`);
  - o anúncio é «{label} removido.».
- **«A guardar…»:** chave nova `form.saving`. É o texto por omissão do botão primário do `IGRPUnsavedChangesBar`, do `IGRPDialogFormFooter` e do `IGRPMultiStepFormSubmit` durante a submissão. Antes era «A carregar…», do `IGRPButton`.
- Inglês e francês acompanham todas as chaves novas e alteradas.

## Verificação

- **TDD:** dois ficheiros novos, `primitives/__tests__/campos-foco.test.tsx` (22 testes) e `horizon/__tests__/campos-foco.test.tsx` (16 testes). Todos falharam antes da mudança, menos um: «um campo desativado com motivo continua a dizer porquê», que já passava e fica como guarda.
- **Testes alterados:** classe nova do anel em `disabled-invalid`, `canvas-switch-botao` e `ds-v3-p1-correcoes`; ids `-description` em `file-upload-v3`, `identifier-field` e `textarea-counter`; foco e erro global em `form` e `form-list-behavior`.
- **`test` do design system:** 212 ficheiros e 2 322 testes passam, 5 ignorados (1 ficheiro ignorado). Numa primeira passagem completa, 6 testes de outros ficheiros (tabela, gráficos, datas, diálogo) passaram o limite de 5 s com a máquina carregada; sozinhos passam, e a segunda passagem completa passou toda.
- **`typecheck` do design system:** passa.
- **`lint` do design system:** 0 erros e 4 avisos, que já existiam.
- **`format:check` do design system:** só falha o `short-viewport.test.tsx`, que esta branch não muda.
- **`pnpm lint:i18n:framework`:** «no hardcoded strings».
- **Não verificado no browser:** o hover, o anel destrutivo, a legenda «\* obrigatório» (CSS `:has()`) e o `scroll-padding-bottom` com o teclado virtual.

## Fica para depois

- **`Button`:** ainda usa `aria-invalid:outline-destructive`. O botão é de outra branch (64). Passa ao token quando as duas se juntarem.
- **Campos sem `disabledReason` ligado:** combobox, seleção múltipla, etiquetas, cor, ficheiro e datas não passam `disabled` ao `IGRPFieldDescription`. Mostram ainda a ajuda quando estão desativados.
- **Borda de erro manual que fica:** checkbox, switch e ficheiro dentro de formulário, o invólucro do `IGRPTagInput` e a amostra do `IGRPInputColor`. Nestes, o `aria-invalid` não está no mesmo elemento.
- **Ajuda em `text-xs`:** a ajuda do `IGRPInputColor` e as dos seletores de datas múltiplas e de intervalo ainda são parágrafos próprios, sem o `FieldDescription`.
- **Barra fixa estática abaixo de 480 px de altura:** o `scroll-padding-bottom` continua a reservar a altura da barra, sem necessidade.
- **Duas barras fixas ao mesmo tempo:** partilham o `--action-bar-h`; a que desmonta primeiro apaga o valor da outra.
- **`id` no `IGRPInputText` dentro de um formulário:** o controlo usa o id do `FormItem` e ignora o `id` dado. O resumo aponta para o id real.
