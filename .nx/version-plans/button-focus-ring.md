---
'@kosmeo-ui/react': patch
---

`Button` and `IconButton` show their focus ring only for keyboard focus, with a gap between the button and the ring. Before, every click, and closing a dialog, drew a ring in the button's own colour, so the button looked like it had grown.
