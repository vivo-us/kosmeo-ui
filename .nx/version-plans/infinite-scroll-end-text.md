---
'@kosmeo-ui/react': minor
---

`InfiniteScroll` ends with the text "End of results" once every page is loaded, instead of a disabled "No More Pages" button.

It takes `error` (from `useInfiniteCursor`): after a failed load the list says so and offers "Try again", rather than reading as ended or empty. `useInfiniteCursor`'s `loadMore` retries a failed load.
