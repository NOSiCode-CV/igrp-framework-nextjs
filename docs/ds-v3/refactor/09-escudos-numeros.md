# 09: Escudos e números

**Data:** 19/11/2026 · **Ticket:** [09-escudos-numeros.md](../tickets/09-escudos-numeros.md) · **Estado:** feito na árvore de trabalho da `refactor/ds-v3`, sem commit

## O que se fez

Em português, os números do pacote levam um ponto nos milhares, também com quatro algarismos (1.284). Há dois componentes novos para escudos: o `IGRPMoney` mostra um montante como 12.500$50, e o `IGRPCurrencyField` é um campo que se escreve como número e guarda centavos.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `lib/intl.ts` | O `igrpNumberFormat` devolve, para `pt-*`, um formatador com ponto nos milhares e `useGrouping: "always"` (subclasse de `Intl.NumberFormat` que troca o separador em `formatToParts` e `format`) |
| `lib/escudos.ts` (novo) | `igrpFormatEscudos(centavos)` e `igrpParseEscudos(texto)`. Ficam fora do barrel. |
| `components/horizon/money.tsx` (novo) | `IGRPMoney` |
| `components/horizon/input/currency.tsx` (novo) | `IGRPCurrencyField` |
| `components/horizon/input/number.tsx` | Usa o `igrpNumberFormat`. Com `formatOptions`, edita-se com a vírgula decimal, e um ponto solto que não seja um grupo de três continua a ser decimal. |
| `components/primitives/chart.tsx` | O tooltip usa o `igrpNumberFormat` em vez de `toLocaleString` |
| `components/horizon/data-table/cell.tsx` | Montante com `currency="CVE"` passa pelo `IGRPMoney` |
| `i18n/strings*.ts` | `money.accessible`, `money.euros`, `currencyField.unit`, `currencyField.invalid` |
| `lib/escudos.test.ts`, `lib/intl.test.ts`, `components/horizon/__tests__/escudos.test.tsx` | Testes novos |
| `__tests__/input-number.test.tsx`, `primitives/__tests__/chart-locale.test.tsx` | Esperam o ponto nos milhares |
| `design-system-storybook/src/stories/money.stories.tsx` | `Montantes`, `FiguraGrande`, `Campo` |
| `.changeset/ds-v3-escudos-numeros.md` | `patch` |

### API

- **`IGRPMoney`**: `cents`, `size` (`md` | `lg`), `showEuros`, `className`. Mostra o valor numa só linha (`whitespace-nowrap`), em algarismos tabulares. O texto visível tem `aria-hidden`, e um `sr-only` diz «12.500,50 escudos». `lg` tem 24 px e passa a 32 px a partir de 768 px. `showEuros` junta «≈ 113,37 €» ao câmbio fixo de 110,265.
- **`IGRPCurrencyField`**: `name`, `label`, `helperText`, `error`, `required`, `disabled` e `disabledReason`, `value`/`defaultValue` (centavos ou `null`), `onValueChange`. O campo usa `inputMode="decimal"`. Ao entrar, mostra «12500,50»; ao sair, «12.500$50». O nome acessível acaba em «em escudos». Um texto que não é montante mostra «Indique um montante, p. ex. 12.500$50.» e não muda o valor. Liga-se ao `IGRPForm` pelo `name`.
- **Negativos:** com o sinal de menos tipográfico (U+2212) no texto visível.

## Decisões tomadas fora do ticket

- **O ponto nos milhares só vale para o português.** Em inglês e francês, cada língua mantém o seu formato. Os escudos escrevem-se sempre à moda de Cabo Verde, seja qual for a língua.
- **O `IGRPInputNumber` sem `formatOptions` continua a mostrar `String(valor)`**, sem grupos. Só os campos formatados passam pelo formatador.
- **Edição com vírgula:** um `IGRPInputNumber` formatado mostrava «12.55» ao editar. Com o ponto como separador de milhares, «12.555» passaria a 12555. Agora edita-se como «12,55».
- **O utilitário não sai no barrel.** O `igrpNumberFormat` já era interno, e as apps formatam pelos componentes.
- **A expressão «escudos»** é igual nas três línguas, porque é o nome da moeda.

## Verificação

Ver [onda-3-verificacao.md](onda-3-verificacao.md). Os testes do formatador e dos escudos foram escritos antes do código e falharam primeiro.

## Revisão

Feita com a skill `ponytail-review`:
- **Corrigido:** «-0» era lido como zero negativo. Agora é zero.

## O que fica para depois

- **Ticket 21:** em português, os números passam a ter ponto nos milhares (1.284 em vez de 1284 ou 1 284). Os testes das apps que comparam números formatados mudam. O `IGRPInputNumber` formatado edita-se com a vírgula.
- **`IGRPStatsCard` e outros componentes que mostram números passados pela app como texto:** não formatam, por isso não mudam. Se a app formatar com `toLocaleString("pt-PT")`, continua a ter o espaço.
