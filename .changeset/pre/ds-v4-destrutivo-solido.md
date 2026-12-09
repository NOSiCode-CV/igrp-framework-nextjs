---
"@igrp/igrp-framework-react-design-system": patch
---

The destructive button is solid red `#B42318` with white text in both themes. It was a light red tint with red text. Its hover is `#961D14`, from the new `--destructive-solid-hover` token. The destructive `Badge`, and the solid destructive colours of `IGRPBadge`, `IGRPAlert`, `IGRPAlertDialog` and `IGRPInfoCard`, use the same fill. In dark, the destructive `Badge` was `#FF9585` at 60 % with white text, which was hard to read.

In dark, `--destructive-foreground` is now white, the text colour on `--destructive-solid`. If an app puts `text-destructive-foreground` on `bg-destructive`, switch the background to `bg-destructive-solid`: in dark, `--destructive` (`#FF9585`) is only for error text, icons and borders.
