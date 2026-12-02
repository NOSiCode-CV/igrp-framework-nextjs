---
"@igrp/igrp-framework-react-design-system": patch
---

New `IGRPAddressField`: an address in Cabo Verde, chosen by island, municipality and parish, in that order. The app passes the lists as `territory` (islands, each with its municipalities, each with its parishes).

- Each level stays focusable but `aria-disabled` until the one before is chosen, and says why under it ("Escolha primeiro a ilha.").
- A level with a single option chooses it on its own and says so ("É o único concelho de Boa Vista, já escolhido.").
- Changing a level clears the levels below it.
- "A morada é fora de Cabo Verde" switches to country, city and a free address.
- With `readOnly`, the address shows as text, from the closest level to the most general ("Nossa Senhora da Graça, Praia, Santiago").

The value is an `IGRPAddress`: `{ abroad: false, island, municipality, parish }` with the codes, or `{ abroad: true, country, city, address }`. The field binds to `IGRPForm` by `name`, or takes `value`/`defaultValue`/`onValueChange` outside a form. The `IGRPAddress` and `IGRPTerritory*` types are exported.
