---
"@igrp/framework-next-ui": patch
---

Layout without a sidebar (`IGRPLayoutFull sidebar={null}`): the page area now paints `bg-background`, as it does with a sidebar. Before, the page showed through to whatever was behind it; in apps whose `body` is transparent (demo-v1's `globals.css`) that was the browser canvas, so the page was black and its text unreadable.
