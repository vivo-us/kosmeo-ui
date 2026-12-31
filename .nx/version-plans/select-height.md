---
'@kosmeo-ui/react': patch
---

`Select` is as tall as `Input`, `SearchSelect`, `SearchList` and `MultiSelect` at each size, so they line up side by side. It was 6 to 7 pixels taller; remove any override that made up for it.
