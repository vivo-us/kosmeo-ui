---
'@kosmeo-ui/react': minor
---

`InfiniteScroll`'s Refresh icon turns for a second after a click, and for as long as `isReloading` (from `useInfiniteCursor`) is true, so a reload that brings back the same rows still shows that it ran. `IconButton` takes `spin`.
