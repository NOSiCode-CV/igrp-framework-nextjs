---
"@igrp/igrp-framework-react-design-system": patch
---

`IGRPInputPhone` and `IGRPPhoneField`: the country picker is now a searchable list instead of a native `<select>`. Search by country name (accents ignored) or by calling code ("238" or "+238"). The picker shows the calling code without a flag and sits in its own box next to the number, each with its own focus ring. Its accessible name is "Indicativo: {país} +{código}" (new catalog keys `inputPhone.countrySelectorValue` and `inputPhone.searchCountry`). Props are unchanged; the value is still E.164.
