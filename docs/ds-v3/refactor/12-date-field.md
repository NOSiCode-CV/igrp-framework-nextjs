# 12: IGRPDateField

**Data:** 19/11/2026 · **Ticket:** [12-date-field.md](../tickets/12-date-field.md) · **Estado:** feito na árvore de trabalho da `refactor/ds-v3`, sem commit

## O que se fez

Há um campo de data novo, o `IGRPDateField`. A data escreve-se à mão como dd/mm/aaaa, e as barras entram sozinhas. O calendário só ajuda: abre num botão e a semana começa à segunda. Por baixo do campo aparece o dia por extenso, para confirmar. Uma data impossível ou fora do intervalo diz porquê quando se sai do campo. O valor guarda-se em ISO 8601.

## O que mudou

### Ficheiros

| Ficheiro | Alteração |
|---|---|
| `components/horizon/input/date-field.tsx` (novo) | `IGRPDateField` |
| `i18n/strings*.ts` | Grupo `dateField`: `placeholder`, `pick`, `pickEmpty`, `format`, `month`, `daysInMonth`, `min`, `max` |
| `components/horizon/__tests__/date-field.test.tsx` | 9 testes |
| `design-system-storybook/src/stories/input/date-field.stories.tsx` | `Estados`, `DataImpossivel`, `Intervalo` |
| `.changeset/ds-v3-date-field.md` | `patch` |

### API e comportamento

- **Props:** `name`, `label`, `helperText`, `error`, `required`, `disabled` e `disabledReason`, `value`/`defaultValue` (ISO ou `null`), `onValueChange`, `min`, `max` (ISO). Liga-se ao `IGRPForm` pelo `name`.
- **Escrita:** usa o `maskDateInput` com `dd/MM/yyyy`, `inputMode="numeric"` e `maxLength` 10.
- **Validação ao sair:** dá «Escreva a data como dd/mm/aaaa.», «O mês vai de 1 a 12.», «Novembro tem 30 dias.», «Indique uma data a partir de 01/01/2026.» ou «Indique uma data até 31/12/2026.». Depois do primeiro erro, o campo volta a validar a cada alteração. Uma data inválida grava `null`.
- **Calendário:** o botão chama-se «Escolher data, terça-feira, 10 de novembro de 2026» (ou «Escolher data» sem data). Tem `weekStartsOn={1}`, e os dias fora de `min`/`max` ficam desativados. Escolher um dia escreve a data e devolve o foco ao campo.
- **Dia por extenso:** ocupa a linha da ajuda quando há uma data, ligado por `aria-describedby`.

## Decisões tomadas fora do ticket

- **Componente novo em vez de alterar o `IGRPDatePickerInputSingle`.** O seletor antigo guarda um `Date` e usa `dd-MM-yyyy`. Mudá-lo para ISO e `dd/MM/yyyy` partia as apps. O `IGRPDateField` aproveita a máscara (`lib/date-input-format.ts`), o `Calendar` e o `Popover` do seletor antigo, que fica como estava (expand–contract).
- **Sem `autoFocus` no calendário**, porque a regra `jsx-a11y/no-autofocus` não o permite. O Radix leva o foco para o primeiro controlo do popover, e o Tab chega aos dias.
- **O nome do mês no erro** vem do `Intl`, com a primeira letra maiúscula («Novembro tem 30 dias.»).

## Verificação

Ver [onda-3-verificacao.md](onda-3-verificacao.md). O teste foi escrito antes do componente.

## Revisão

Feita com a skill `ponytail-review`:
- **Corrigido:** sair do campo sem escrever apagava uma data guardada que estivesse fora de `min`/`max`, também num campo só de leitura. Agora o erro aparece, mas o valor só fica vazio se a pessoa escreveu. Há um teste novo para este caso.

## O que fica para depois

- **Data com hora** («10/11/2026, 10h42», hora de Cabo Verde, R45): não faz parte do ticket.
- **Dias úteis com feriados:** não fazem parte do ticket.
- **Ticket 21:** as apps que usam o `IGRPDatePicker` para datas escritas à mão podem passar para o `IGRPDateField`. O valor muda de `Date` para texto ISO.
