# Campos pendentes e barras de ações

**Data:** 02/12/2026 · **Branch:** `refactor/ds-v3-66-campos-pendentes`, a partir da `refactor/ds-v3` (`e947a926`) · **Origem:** o «Fica para depois» dos registos 61, 62 e 65: ajuda e erro nos campos desativados, ajuda de 13 px, papel do erro e peso do rótulo no switch, `showEuro` no campo de escudos e o `--action-bar-h`. A referência é o canvas (quadros `Campo`, `Formulário`, `Escudos e datas` e `Switch`).

## Mudança

### Desativado sem motivo

- Um campo desativado sem `disabledReason` não mostra ajuda nem erro, e o `aria-describedby` deixa de apontar para eles. O registo 62 fê-lo nos campos de texto. Agora vale em todos os campos Horizon, com e sem formulário:
  - combobox, seleção múltipla, etiquetas, cor, ficheiro (as duas variantes);
  - seletores de datas (simples, múltiplas, intervalo e com campo de texto), campo de data, data e hora;
  - número, escudos e identificador em modo formulário (sem formulário já o faziam);
  - seleção, checkbox, switch, grupo de rádios, campo com add-on e lookup;
  - editor de texto rico.
- O telefone, a hora, a área de texto, o URL, a palavra-passe e a pesquisa já o faziam nos dois modos.
- **`IGRPFormField`:** aceita `disabled`, que esconde a ajuda e a mensagem e põe `data-disabled` no `FormItem`. Aceita também `labelClassName`.
- **`IGRPFormFieldMessage`** (novo, interno, em `form/form-field.tsx`): a linha por baixo de um campo dentro de um formulário. Mostra o erro, senão o motivo, senão a ajuda, e nada se o campo estiver desativado sem motivo. Substitui o bloco `FormDescription` + `FormMessage` que se repetia no escudos, no campo de data, no identificador, na seleção, nos seletores de datas e no próprio `IGRPFormField`.
- Os campos que montavam a ajuda e o erro à mão passam a usar o `IGRPFieldDescription` e o `igrpFieldDescribedBy`, com `reserve={false}` onde não havia linha reservada, para o espaço não mudar.

### Ajuda de 13 px

- A ajuda do `IGRPInputColor` e dos seletores de datas múltiplas e de intervalo deixa de ser um parágrafo próprio (`text-xs`, `text-sm`) e passa pelo `IGRPFieldDescription`: 13 px com entrelinha 1,4.

### Switch

- Com `onSave`, uma gravação falhada diz-se na região `role="status"` da linha, como no quadro, e já não num `role="alert"`. O texto continua a ser a descrição do switch e tem o ícone e a cor de erro.
- O rótulo da linha passa a peso 400 (`font-normal`), com e sem formulário. Dentro de um formulário o `labelClassName` passa a chegar ao rótulo.

### Escudos

- **`IGRPCurrencyField`** ganha `showEuro`. Com um montante válido, a linha de ajuda diz «≈ 113,37 € ao câmbio fixo de 110,265.», como no quadro, em vez da ajuda. Vazio, mostra a ajuda. Um erro tem prioridade.
- Chave nova `currencyField.euros` em pt-PT, inglês e francês.
- A conversão é a do `IGRPMoney`, partilhada pela função `igrpFormatEuros` em `money.tsx`.

### Barras de ações

- **Duas barras ao mesmo tempo:** o hook guarda as barras montadas e a altura de cada uma. O `--action-bar-h` tem a maior, porque as duas ficam no mesmo bordo de baixo. O `scroll-padding-bottom` só é reposto quando sai a última barra.
- **Abaixo de 480 px de altura:** a barra é estática, por isso o `--action-bar-h` vale 0. O hook ouve o `matchMedia("(max-height: 479px)")` e atualiza o valor quando a altura da janela muda. Os toasts, que somam o `--action-bar-h`, também deixam de subir sem razão.

## Verificação

- **TDD:** ficheiro novo `horizon/__tests__/campos-pendentes.test.tsx` (62 testes). Os 40 testes de desativado falharam todos antes da mudança. Os de 13 px, switch e escudos falharam contra o código anterior, menos dois guardas (a ajuda com o campo vazio e o `showEuro` desligado). Os dois das barras falharam antes do hook novo.
- **Testes alterados:** `switch-save.test.tsx` procura o erro na região `status` e não num `alert`.
- **`test` do design system:** 218 ficheiros e 2 448 testes passam, 5 ignorados (1 ficheiro ignorado), numa passagem completa sem limites de tempo excedidos. Depois juntaram-se os 2 testes do editor de texto rico; esse ficheiro e os testes do editor passam (131 testes).
- **`typecheck` do design system:** passa.
- **`lint` do design system:** 0 erros e 4 avisos, que já existiam.
- **`format:check` do design system:** passa.
- **`pnpm lint:i18n:framework`:** «no hardcoded strings».
- **Não verificado no browser:** o `matchMedia` com uma janela real abaixo de 480 px, duas barras reais ao mesmo tempo e o anúncio do erro do switch com um leitor de ecrã.

## Fica para depois

- **Formulário desativado:** um `IGRPForm` com `disabled` não esconde a ajuda nem o erro dos campos; só o `disabled` do próprio campo conta, como no `IGRPInputText`.
