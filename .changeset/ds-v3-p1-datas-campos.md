---
"@igrp/igrp-framework-react-design-system": patch
"@igrp/framework-next-ui": patch
---

Correções em campos de texto, de documento, de morada, de datas e no breadcrumb.

- **`IGRPTextarea`:** o contador já não é uma região viva. O leitor de ecrã só ouve dois avisos: quando o texto passa os 80 % do limite e quando chega ao limite. O número à vista continua a mudar a cada tecla. O campo fica a 16 px abaixo de 768 px, porque o wrapper deixou de forçar `text-sm`.
- **`IGRPIdentifierField`:** o resultado da pesquisa (dados confirmados, «Por verificar» ou erro) tem o id `<id>-result` e entra no `aria-describedby` do campo, junto com a ajuda e o erro.
- **`IGRPAddressField`:** passar a «Fora de Cabo Verde» e voltar já não apaga a ilha, o concelho e a freguesia. Os dados de fora também se mantêm. O valor emitido continua a ser só o do modo ativo.
- **`IGRPDateTimeInput`:** o placeholder por omissão vem da nova chave `dateTime.placeholder` do catálogo («dd/mm/aaaa, hh:mm» em pt-PT), igual à máscara. Acabou o «dd-MM-yyyy, --:--». O formato do valor e a máscara não mudam.
- **`IGRPCalendarMultiple` e `IGRPCalendarRange`:** os dias passados em `disabled` juntam-se aos de `disableBefore`, `disableAfter` e `disableDayOfWeek`. Antes eram ignorados.
- **Breadcrumb do next-ui:** um segmento que parece código (só maiúsculas, algarismos e `_`, como `DEPT_FINANCAS`, ou um UUID) aparece como está, sem ser transformado em «Dept Financas». Os outros segmentos continuam como antes.

**Migração (`IGRPDatePickerMultiple` e `IGRPDatePickerRange`):**

- `disabled={true}` passa a desativar o campo, como no `IGRPDatePickerSingle`.
- Os dias bloqueados passam para a nova prop `disabledDays`. Um matcher em `disabled` (por exemplo `disabled={{ dayOfWeek: [0] }}`) continua a bloquear esses dias, mas está deprecado e dá um aviso na consola em desenvolvimento. Troque `disabled={matcher}` por `disabledDays={matcher}`.
- `disabledPicker` continua a funcionar, mas está deprecado. Use `disabled`.
- Quem usava o `placeholder` por omissão do `IGRPDateTimeInput` passa a ver «dd/mm/aaaa, hh:mm». Para outro texto, passe `placeholder` ou mude `dateTime.placeholder` no `IGRPI18nProvider`.
