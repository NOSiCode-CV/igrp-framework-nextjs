---
"@igrp/igrp-framework-react-design-system": patch
---

Superfícies elevadas como no canvas «Identidades v3».

- **Fundo dos diálogos:** `Dialog`, `AlertDialog`, `Sheet` e `Drawer` escurecem a página com o token novo `--scrim` (`bg-scrim`): `rgb(15 34 54 / 45%)` no claro e `rgb(0 0 0 / 60%)` no escuro, em vez de preto a 10 %. O desfoque mantém-se.
- **Hover nos menus:** em `DropdownMenu`, `ContextMenu`, `Menubar` e `Select`, o item com o rato ou o foco do teclado passa a `--muted` (#EEF3F8 / #13315C), e já não à cor de seleção (`--accent`), que o fazia parecer escolhido.

Migração: nada a fazer. Uma app que pintava o seu próprio fundo de diálogo por cima do `bg-black/10` pode tirá-lo.
