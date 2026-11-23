---
"@igrp/igrp-framework-react-design-system": patch
---

Links follow the canvas «Identidades v3» in both themes.

- The `link-underline` utility now always underlines: 1px thick, 3px from the text, at 45% of the link colour. The line takes the full colour on hover.
- The `--link-underline` token is removed. It was `none` in light and `underline` in dark.
- `IGRPLink` with `underline="hover"` (the default) and the `Button` `link` variant use the utility. In light, links are now underlined without hover.
- The `Button` `link` variant draws at weight 400 (`font-normal`) instead of 500.
