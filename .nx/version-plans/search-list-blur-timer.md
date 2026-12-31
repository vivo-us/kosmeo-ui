---
'@kosmeo-ui/react': patch
---

`SearchList` no longer calls `onSelect` after it unmounts, when a dialog closes right after the field loses focus. In tests, this was a `window is not defined` error after the run.
