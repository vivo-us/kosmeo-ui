---
'@kosmeo-ui/react': patch
---

Inside a `Modal`, Escape closes only the open list, and what was typed in the modal stays. This now covers `Select`'s picker, `SearchList` while it shows a message ("Start typing to search", "No results found") and `PhoneInput`'s country picker, which Escape didn't close before.
