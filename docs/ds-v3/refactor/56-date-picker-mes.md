# `IGRPDatePickerRange` ignorava o `defaultMonth`

**Data:** 01/12/2026 · **Branch:** `refactor/ds-v3-56-date-picker-mes`, a partir da `refactor/ds-v3` (`6ab80639`) · **Origem:** o `verify_framework` do pipeline #48005 falhou em 2 testes de `date-picker-disabled.test.tsx`.

## Causa

O `IGRPDatePickerRange` passava ao calendário `defaultMonth={value?.from}`. Esse valor substituía o `defaultMonth` dado pela app. Sem intervalo escolhido, o calendário abria no mês de hoje.

Os 2 testes usam `defaultMonth` de novembro de 2026 e procuram dias de novembro. Passaram até 30/11/2026, porque o mês de hoje também era novembro. A 01/12/2026, o calendário abriu em dezembro e os dias não existiam.

## Mudança

`defaultMonth={value?.from ?? calendarProps.defaultMonth}`. Com um intervalo escolhido, o calendário abre no início do intervalo, como antes. Sem intervalo, abre no `defaultMonth` da app.

## Verificação

- `date-picker-disabled.test.tsx`: os 2 testes falharam a 01/12/2026 e passam com a correção (8 de 8).
- Todos os testes, corridos a 01/12/2026:
  - design system: 2 236;
  - next-ui: 402;
  - next: 451;
  - next-auth: 522 (1 ignorado);
  - next-i18n: 33;
  - template: 150.
- Não verificado: as stories com datas no `test-storybook`. Este pipeline não correu esse job.

## Estado do CI no pipeline #48005

- A repetição do download do pnpm (registo 54) correu sem precisar de repetir.
- O `format:check`, o `build:framework`, o `typecheck` e o `lint` passaram.
- O job só falhou nestes 2 testes.
