---
"@igrp/igrp-framework-react-design-system": patch
---

New `IGRPPhoneField`, built on `IGRPInputPhone`: the calling code sits apart in the country selector, which starts on Cabo Verde (+238), and the number is written in national groups ("991 23 45"). The value is E.164 (`+2389912345`). When the field is left, a number that is not valid for its country says so ("Indique os 7 algarismos do número." for Cabo Verde), and after that the field re-checks on every change. It takes the props of `IGRPInputPhone` except `international`.

`IGRPInputPhone` also changes, for both components:
- the country list starts with Cabo Verde, then every country by name;
- the selector shows the calling code (+238) next to the flag;
- the number cannot be typed past the country's maximum length;
- pasting a number with its calling code ("+351 912 345 678" or "00351…") moves the code to the selector instead of reading it as digits.

`IGRPInputPhone` keeps `international` on by default; use `IGRPPhoneField` for the Cabo Verde layout.
