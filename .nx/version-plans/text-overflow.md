---
'@kosmeo-ui/react': patch
---

Long values stay inside their container. Text too long for its box breaks onto another line, everywhere rather than only in headings and paragraphs. A `StatCard` whose number doesn't fit beside its icon puts it on a line of its own, and cards in one grid row match heights. `Alert`, `ListCard`, `SummaryRow`, `EmptyState` and `FileUpload` no longer spill in narrow spaces, `Pagination` and the `RichTextEditor` toolbar wrap, and a `Badge` wider than its container ends in "…".
