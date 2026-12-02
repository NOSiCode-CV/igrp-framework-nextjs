---
"@igrp/igrp-framework-react-design-system": patch
---

New `IGRPTimestamp`: a date as text, relative while recent («há 12 min») and then date and time («20/11/2026, 14:18»).

- Always in one explicit time zone: `timeZone`, else the `IGRPI18nProvider` zone, else `Atlantic/Cape_Verde`. The server and the browser print the same hour; the server render shows the absolute text and the relative text follows on the client.
- Renders a focusable `<time datetime>`. The full date shows in a tooltip that also opens on focus, and a relative time carries it in its accessible name.
- `format="absolute"` always shows date and time.
- The relative-time logic is adapted from Astryx's Timestamp (MIT, Copyright (c) Meta Platforms, Inc. and affiliates); the notice is kept in `timestamp.tsx`.
