---
'@igrp/framework-next-ui': patch
---

Header search trigger (`IGRPTemplateCommandSearch`): same height and text size as the other header controls (`size="default"` instead of `lg`), and no fixed width, so the shortcut is no longer cut off between 640 and 1023 px. The shortcut uses the design system `KbdGroup` and `Kbd`, one key each. Below 640 px the trigger is a borderless icon; from 640 px it shows the icon and the keys, with a «Pesquisar» tooltip; from 1024 px it also shows «Pesquisar…». The accessible name is now «Pesquisar (Ctrl+K)» (or «⌘+K» on Apple), with `aria-haspopup="dialog"` and `aria-keyshortcuts`.

New catalog key `commandSearch.triggerName` (pt «Pesquisar», en «Search», fr «Rechercher»). The `commandSearch` texts use «…» instead of «...», and the pt placeholder is now «Escreva um comando ou pesquise…».
