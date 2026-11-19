---
"@igrp/igrp-framework-react-design-system": patch
---

Um só anel de foco em todos os componentes (DS v3, ticket 02).

- O `tokens.css` traz o utilitário `focus-ring`: contorno de 2 px em `--focus-ring` com 2 px de folga. Usa-se com uma variante, por exemplo `focus-visible:focus-ring`.
- Os primitivos e os componentes `IGRP*` deixam o halo do shadcn (`ring-3` com `--ring` a 50 %) e a borda colorida ao focar. Passam todos a este anel.
- O acento da entidade (`--primary`) já não muda o anel. Em cores forçadas o anel continua visível, porque é um `outline` e o browser mantém-no.
- Nos campos com prefixo (`InputGroup`, `IGRPInputAddOn`, `IGRPInputNumber`, `IGRPInputPhone`), no editor de texto rico e nos cartões de escolha (`FieldLabel` com `Field`), o anel envolve o grupo e o controlo interior não mostra o seu.

Nas apps: uma classe própria com `ring-ring` ou `ring-primary` para foco passa a `focus-visible:focus-ring`.
