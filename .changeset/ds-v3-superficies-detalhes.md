---
"@igrp/igrp-framework-react-design-system": patch
---

Superfícies elevadas: o resto do canvas «Identidades v3».

- **Contorno:** `Popover`, `HoverCard`, `Select`, `DropdownMenu`, `ContextMenu` e `Menubar` passam a ter a borda `--border` e a sombra `--shadow-overlay`. No escuro, isso dá um anel de 1 px branco a 12 %, em vez de 10 %. `Dialog` e `AlertDialog` usam a mesma sombra, sem borda.
- **Hover em muted:** as setas do `IGRPInputNumber`, o seletor de país do `IGRPInputPhone`, os separadores do `IGRPTabs` (variante `underline`) e o `Badge` `outline` com ligação passam a `--muted` no hover, já não à cor de seleção.

Migração: nada a fazer.
