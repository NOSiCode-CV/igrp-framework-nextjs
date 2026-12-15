---
"@igrp/igrp-framework-react-design-system": patch
---

Fecha os 8 achados Crítico/Alto que a auditoria v3 do App Center encontrou em aberto no código:

- `IGRPLabel`: liga-se ao controlo com `htmlFor`; `id` passa a ser o id do `<label>`. `id`/`name` sem `htmlFor` continuam a funcionar como alvo, com aviso de depreciação. Sem alvo, o rótulo já não aponta para um id que nenhum controlo tem. Mostra `children` quando não há `label` (D35#2, D35#3, DS11). Os campos do DS passam `htmlFor`.
- `IGRPModalDialog`: só o corpo faz scroll; cabeçalho, X e rodapé ficam visíveis. O X fica por cima do cabeçalho fixo, que lhe deixa espaço (D38#1, D38#2).
- `IGRPInputAddOn`: o input recebe `name` e liga-se ao `IGRPForm` (D34#2).
- `IGRPStepperProcess`: ocupa a largura do contentor em vez de `90vw` (D10#3).
- `IGRPStatsCard` (`titleColored`, `valueColored`) e `IGRPAlert` sólido com `bgColored={false}` usam o texto do papel, não `*-foreground` (DS1).
