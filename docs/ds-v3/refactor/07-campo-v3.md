# 07: Campo v3

**Data:** 19/11/2026 · **Branch:** `refactor/ds-v3-07-campo-v3` · **Ticket:** [07-campo-v3.md](../tickets/07-campo-v3.md) · **Estado:** integrado na `refactor/ds-v3` por merge local (`51d3cbed`), depois de rebase sobre o 02, o 04, o 05 e o 06

## O que se fez

Os campos de texto reservam a linha do erro, por isso nada salta quando o erro aparece. O erro tem um ícone. Um campo desativado pode dizer porquê e, nesse caso, continua focável. O preenchimento automático do browser mantém as cores do tema.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/field-description.tsx` | O `IGRPFieldDescription` passa a ser a linha reservada: mostra o erro, senão o motivo, senão a ajuda. Ganha o `IGRPFieldMessageSlot` (a linha vazia), o `igrpFieldDescribedBy` (o id da mensagem visível) e o `igrpDisabledProps` (o `aria-disabled` e o `readOnly` em vez do `disabled`). Os três novos não saem no barrel. |
| `components/horizon/input/{text,textarea,password,url,number,time,phone,search}.tsx` | Usam a linha reservada e aceitam `disabledReason`, com e sem formulário |
| `components/primitives/field.tsx` (`FieldError`) e `form.tsx` (`FormMessage`) | Ícone `CircleAlert` antes do texto, com `aria-hidden` |
| `components/primitives/input.tsx` e `textarea.tsx` | Estilo do `:-webkit-autofill` e do `aria-disabled` (`bg-muted`, texto sem opacidade) |
| `types.ts` | `IGRPInputProps.disabledReason` |
| `lib/dom-props.ts` | `disabledReason` entra nas chaves que nunca chegam ao DOM |
| `components/horizon/__tests__/field-v4.test.tsx` | 50 testes novos |
| `design-system-storybook/src/stories/input/field-v4.stories.tsx` | Stories `Estados`, `ErroNaoSalta`, `DesativadoComMotivo` e `EmLinha` |
| `.changeset/ds-v4-campo-v4.md` | `patch` no design system |

### API

- **`disabledReason?: string`** nos campos da família. Só conta com `disabled`. O controlo fica `aria-disabled="true"` e `readOnly`, continua na ordem de Tab, e o motivo substitui a ajuda (id `{nome}-reason`), ligado por `aria-describedby`. Sem motivo, o `disabled` funciona como antes.
- **`IGRPFieldDescription`** aceita `disabledReason` e reserva sempre uma linha.

### Comportamento

- **Linha reservada:** 20 px (`min-h-5`) por baixo de cada campo com rótulo, mesmo sem ajuda. Os campos com rótulo ficam mais altos do que antes: 20 px mais um intervalo do `Field`. O `IGRPCombobox` e o `IGRPMultiSelect` também a ganham, porque já usavam o `IGRPFieldDescription`. Um erro com mais de uma linha continua a empurrar o resto.
- **Campo sem rótulo:** não reserva a linha. Um campo sem rótulo costuma estar numa linha ao lado de um botão (o compositor do `IGRPChat`, uma pesquisa numa barra), e a linha vazia desalinhava-os. A ajuda, o motivo e o erro continuam a aparecer por baixo quando existem. O `IGRPFieldDescription` e o `IGRPFieldMessageSlot` aceitam `reserve`, e a família passa `reserve={!!label}`.
- **Ícone do erro:** está no `FieldError` e no `FormMessage`, por isso todos os campos que mostram erros o ganham, também fora da família. Tem o tamanho da letra (`1em`), está centrado na primeira linha e não é anunciado.
- **Autofill:** `inset-shadow` de 1000 px com `--card` e `-webkit-text-fill-color` com `--foreground`. Depois do 02, o anel de foco é um `outline` (`focus-ring`), por isso não interfere com a sombra interior e continua visível num campo preenchido. O `aria-invalid:ring-*` continua a compor-se com o `inset-shadow` na mesma `box-shadow`.
- **Desativado com motivo, aspeto:** fundo `--muted` e cursor `not-allowed`, com o texto a contraste total. O campo é focável e o valor tem de se ler, por isso não leva o `opacity-50` do `disabled`. Os addons do `InputGroup` (olho da palavra-passe, protocolo) não mudam de aspeto.
- **Desativado com motivo, comportamento:** no `IGRPInputNumber` os botões de passo desaparecem, como num campo só de leitura. No `IGRPInputPhone`, o país também fica bloqueado. No `IGRPInputUrl`, o seletor de protocolo fica `disabled`. No `IGRPInputSearch`, o Enter não pesquisa e o botão fica `disabled`.
- **`IGRPInputPhone`:** a ajuda deixou de ser um `<p aria-live="polite">` próprio e passou a ser o `FieldDescription` comum.

## Decisões tomadas fora do ticket

- **Que campos são a «família»:** `text`, `textarea`, `password`, `url`, `number`, `time`, `phone` e `search`. Ficaram de fora:
  - os seletores (`select`, `combobox`, `multi-select`), a cor e o ficheiro, que não são campos de texto;
  - os `date-picker`, que o ticket 12 refaz.
  - O `IGRPFormField` genérico também ficou de fora, porque é do ticket 08.
- **`inputMode="numeric"`:** nenhum campo do DS usava `type="number"`, por isso não havia nada para trocar. O `IGRPInputText` continua a aceitar `type="number"`, para não partir as apps, e a documentação passa a mandar usar `inputMode="numeric"` em identificadores e códigos. Um teste falha se algum ficheiro de `components/horizon/input` voltar a usar `type="number"`. O ticket 11 (`IGRPIdentifierField`) aplica a regra.
- **O ícone vai nos primitivos e não no wrapper:** o `FieldError` e o `FormMessage` são o único sítio por onde passam todos os erros. Os dois já tinham alterações IGRP e ficam marcados com `IGRP CUSTOM (DS v3)`.
- **Um valor desativado com motivo continua a ir no envio:** o campo está só de leitura e não `disabled`, por isso o react-hook-form e o envio nativo mantêm o valor. Para um campo bloqueado, isto é o que se espera.
- **O anel de foco (`ring-*`) não mudou:** é do ticket 02.

## Verificação

| Comando | Resultado |
|---|---|
| `pnpm --filter @igrp/igrp-framework-react-design-system test` | 1301 testes (1251 + 50). Numa execução anterior, com a máquina carregada, 3 testes antigos passaram dos 5 s (`build-pipeline`, `row-actions`, `editor`); com `--testTimeout 60000` passam os 56 desses ficheiros. |
| `… lint` | 0 erros e os 2 avisos antigos (`react-hooks/incompatible-library`) |
| `… typecheck` | passa |
| `pnpm lint:i18n:framework` | sem textos escritos no código (o ticket não acrescenta textos: o motivo vem da app) |
| `pnpm build:framework` | passa |
| Storybook, axe | ver a tabela seguinte |

O teste foi escrito antes do código. Na primeira execução, 17 casos falharam pelas razões esperadas.

A passagem por omissão (claro, largura por omissão) é a do `ci:local --only=storybook`. As outras três usam a configuração temporária do handoff. Todas contam as 512 stories de antes mais as 4 novas.

| Passagem | Resultado |
|---|---|
| Tema claro, largura por omissão | 516 de 516 passam |
| Tema claro, 375 px | 516 de 516 passam |
| Tema escuro, largura por omissão | 516 de 516 passam |
| Tema escuro, 375 px | 516 de 516 passam |

**O axe numa worktree:** dentro de `.claude/worktrees`, o `test-storybook` diz «No tests found», porque o Jest não encontra stories num caminho com `.claude`. Uma junção também não resolve. O que funcionou foi o caminho da nota do ticket 06: servir o Storybook construído numa porta própria (6017) e correr o binário da worktree em modo `--index-json` a partir de uma pasta fora da `.claude`, com a configuração do handoff.

**Revisão:** feita com a skill `code-review`, com 6 pontos:
- **Corrigido:** o valor de um campo desativado com motivo ficava a 50 % de opacidade. Passou a fundo `--muted` com o texto a contraste total. Isto também resolveu os dois pontos sobre partes do campo esbatidas e outras não (o contorno do `IGRPInputNumber` e os addons do `InputGroup`).
- **Decidido pela pessoa:** a linha reservada aparecia sempre, também nos campos postos em linha com um botão, como o compositor do `IGRPChat` e as barras de pesquisa das apps. A pessoa escolheu não reservar a linha nos campos sem rótulo. A story `EmLinha` mede a linha: tem a altura dos controlos.
- **Não alterado:** o nome do ficheiro das stories (`field-v4.stories.tsx`) não segue um componente, porque mostra a família toda. A escolha «motivo, senão ajuda» ficou repetida no caminho com formulário do `text.tsx` e do `search.tsx`, que usam o `FormDescription`/`FormMessage` e não o `IGRPFieldDescription`.

**Não verificado:**
- O autofill num browser real, porque não se pode disparar por código. Confirmou-se que o CSS compilado do Storybook tem as duas regras do `:-webkit-autofill`.
- O template.

**Depois do rebase sobre o 02, o 04, o 05 e o 06:** conflitos só no `input.tsx` e no `textarea.tsx`. Ficaram as linhas do 02 mais a linha nova deste ticket. Na base nova: 1347 testes do DS passam, lint (0 erros), typecheck e i18n passam, e o axe dá 528 de 528 nas quatro passagens.

## O que fica para depois

- **Rebase sobre o 02:** feito. Os conflitos ficaram no `input.tsx` e no `textarea.tsx`: ficaram as linhas do 02 (`focus-visible:focus-ring`) mais a linha nova deste ticket.
- **Ticket 08:** o `IGRPFormField` genérico não reserva a linha nem aceita motivo. O resumo de erros e a validação ao sair do campo são do 08.
- **Ticket 11:** o `IGRPIdentifierField` usa `inputMode="numeric"` e pode passar `disabledReason`.
- **Ticket 12:** o `IGRPDateField` deve usar o `IGRPFieldDescription` para ganhar a linha reservada.
- **Ticket 21 (nota de migração):**
  - os campos ficam mais altos, porque reservam a linha do erro;
  - as apps que usam `disabled` para explicar um bloqueio podem passar `disabledReason`;
  - identificadores com `type="number"` passam a `inputMode="numeric"`.
