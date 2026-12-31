---
'@kosmeo-ui/react': minor
---

A `Table` or `DataTable` wider than its container scrolls sideways inside it, by touch, wheel or keyboard, rather than spill out. The table now sits in a `div`, so a selector such as `.my-card > .k-table` needs updating. A `Dropdown` or filter menu opens over everything, so a table or `Modal` that scrolls no longer cuts it off; it opens upward when there is no room below, and closes when its button scrolls out of view. `useFloatingPosition` takes `align` and `flip` for `below`, and applies `offset` there too.
