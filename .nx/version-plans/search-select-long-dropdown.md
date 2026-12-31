---
'@kosmeo-ui/react': patch
---

`SearchSelect`'s `longDropDown` works: the list grows to 30rem before it scrolls. Without it the list now stops at 12.5rem, as `SearchList`'s does, rather than 20rem; set `longDropDown` where a list needs the room.
