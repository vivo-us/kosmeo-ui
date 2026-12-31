---
name: components
description: Patterns for @kosmeo-ui/react (packages/react), the shared React component library. Use when creating or editing components, hooks, styles, theme tokens or exports in the library.
paths:
  - packages/react/**
---

# @kosmeo-ui/react Patterns

`@kosmeo-ui/react` (`packages/react`) is the shared React 19
component library: `k-` prefixed CSS classes, light/dark theming through CSS
variables and `data-theme` on `<html>`, `Variant`/`Size` prop conventions, and
FontAwesome icons. It has zero internal dependencies and is a released library.

Apps may be served under a base path. A plain `href` a component renders as an
`<a>` (`StatCard`, `Breadcrumbs`) is a full page load, so the app passes it
already prefixed with its own base path. Library components must not hard-code
absolute app paths.

See [examples.md](examples.md) for full code from the current library.

## Layout — `packages/react/`

```
package.json                # "type": "module"; exports "." and "./styles.css"
project.json                # Nx targets: build, check, clean
tsconfig.json               # moduleResolution "NodeNext", jsx "react-jsx"
scripts/copy-css.js         # Copies every .css from src/ to dist/ after tsc
src/
  index.ts                  # Re-exports components + hooks, and the shared types
  styles.css                # Reset, scrollbar, theme tokens (:root + [data-theme="dark"])
  css.d.ts                  # declare module "*.css"
  components/
    index.ts                # Flat barrel — the public component API
    types.ts                # Variant, Size, FlexAlign, FlexJustify, PropsWithVariant, PropsWithSize
    <bucket>/<name>/
      index.tsx             # Default export + exported `<Name>Props`
      styles.css            # Rules for this component, `k-` prefixed
  hooks/
    index.ts                # Hook barrel
    use<Name>.ts            # One hook per file, default export
```

Buckets: `layout/`, `forms/`, `inputs/`, `buttons/`, `overlays/`, `feedback/`,
`data-display/`, `navigation/`, `theme/`. Folder names are camelCase (`borderedSection/`,
`infiniteScroll/`).

## Editing components

- Each component folder holds `index.tsx` + `styles.css` (a few add `utils.ts` or
  sub-folders, e.g. `feedback/badge/utils.ts`, `data-display/infiniteScroll/`).
- `index.tsx` imports its stylesheet with `import "./styles.css";` and default
  exports the component. Export the props interface as `<Name>Props`.
- Relative imports are fully specified — `.js`, and `/index.js` for a folder.
  webpack (and so Next.js) can't resolve anything shorter in an ESM package, and
  `moduleResolution: "NodeNext"` makes `tsc` reject it.
  - Same bucket: `import Centered from "../centered/index.js";`
  - Cross bucket: `import Spinner from "../../feedback/spinner/index.js";`
  - Shared types: `import { PropsWithSize, PropsWithVariant } from "../../types.js";`
- Every component file starts with `"use client";`, so Next.js server components
  can render it.
  - Hooks: `import useFocusTrap from "../../../hooks/useFocusTrap";`
- Use `PropsWithVariant` / `PropsWithSize` for `variant` / `size` props, and map
  them to classes (`k-badge-${variant}`, `k-badge-${size}`) — never to inline
  styles.
- Build class lists as an array filtered with `Boolean` and joined, as `Page`
  does, or a template string for a fixed set.
- Components never raise a toast. They report through a callback (`onError`), and
  the app decides how to show it.
- JSDoc each prop the name doesn't explain (`/** Fill parent height … */`).
- Imports follow the repo order: single-line imports longest → shortest, then
  multi-line imports by the length of their last line. `npm run sort-imports`
  fixes it.
- Internal building blocks that aren't exported: `forms/fieldShell` (label/error
  shell for Input, TextArea, Select, MultiSelect, DateInput), `forms/optionsGroup`
  (CheckboxGroup/RadioGroup shell), `forms/requiredAsterisk`,
  `inputs/dropdownArrowButton`, `inputs/dropdownPanel` (a button and the panel it opens, for
  Dropdown and the filter menus). Reuse them inside the library rather than
  re-creating label or error markup.

## Exports

- Components: add to the flat barrel `src/components/index.ts` with the bucket
  path — `export { default as Foo } from "./<bucket>/foo";` — and its props type
  in the `export type { … }` block below. Consumers never see buckets.
- Hooks: add to `src/hooks/index.ts` (`export { default as useFoo } from "./useFoo";`).
- `src/index.ts` re-exports both barrels plus `Variant`, `Size`,
  `PropsWithVariant`, `PropsWithSize`. Touch it only for new shared types.
- Any new runtime import must be a declared dependency in `package.json`
  (`react-toastify` once resolved only through hoisting and broke the extracted
  build). `react`, `react-dom`, `@tanstack/react-query` and `react-toastify` are
  peers; `axios` is a dev dependency — hooks take the app's `AxiosInstance` as an
  argument.

Consumers:

```tsx
import {
  Button,
  Modal,
  InfiniteScroll,
  useInfiniteCursor,
} from "@kosmeo-ui/react";
import type { Variant, Size, InfiniteScrollMenu } from "@kosmeo-ui/react";
import "@kosmeo-ui/react/styles.css"; // once, in the app entry point
```

## Styling

**Inline styles are forbidden except as a last resort.** Every component gets a
class and a rule in its own `styles.css`:

- Inline `style={{ … }}` can't be themed, defeats hover/focus states and media
  queries, and lets hardcoded colors slip past review.
- Class names: `k-` + kebab-case, BEM-ish by suffix — `k-empty-state`,
  `k-empty-state-block`, `k-empty-state-icon`. Modifier classes are generated
  from props (`k-page-gap-${gap}`, `k-form-grid-${columns}col`).
- CSS custom properties are `--k-` prefixed too (`--k-text-color`), and so are
  `@keyframes` names (`k-spin`, `k-fade-in`): both are global, like classes.
- Data can always be longer than the example. `body` sets `overflow-wrap:
break-word`, but a flex or grid item won't shrink below its longest word, so
  one that holds data also needs `min-width: 0` (or `max-width: 100%` where the
  row should wrap instead, as in `StatCard`). Rows of buttons or controls take
  `flex-wrap: wrap`. Try each at 390px with a long unbroken value.
- What opens over the page must not be clipped by a box that scrolls: use
  `inputs/dropdownPanel` (a `popover`, positioned by `useFloatingPosition`) or
  a `Portal`, not `position: absolute` alone. A table scrolls sideways when it
  is too wide (`data-display/tableScrollArea`).

### Acceptable inline-style cases (rare)

Each exists in the library today:

- **Data-driven color** — `Badge variant="custom" color={hex}` sets
  `backgroundColor` inline and picks `var(--k-text-color-light)` or
  `var(--k-text-color)` for contrast (`feedback/badge/utils.ts`).
- **Runtime measurements** — floating position from `useFloatingPosition`
  (`Tooltip`, `SearchSelect`), table column `width`/`minWidth`/`maxWidth` from
  `TableColumn`.
- **Caller escape hatches** — `Row`, `Col` and `Table` accept a `style` prop.
  Don't add `style` props to new components.

Everything else: **add a class, add a rule, use a var**.

## Colors + theming

**All colors come from CSS variables defined in `src/styles.css`.** Never write
hex/rgb/hsl literals or named colors (`white`) in component CSS or inline styles.
Themes swap by setting `data-theme="dark"` on `<html>` — the consuming app does
that; the library only defines both token sets. An app overrides tokens with
`ThemeProvider` (`theme={{ light, dark }}`, camelCased token names), which writes them on
`:root:not([data-theme="dark"])` and `:root[data-theme="dark"]` so they outrank `styles.css`;
`theme/themeProvider/tokens.ts` lists every token, and a test keeps it in step with `styles.css`.
`color-mix(in srgb, var(--k-x) 15%, var(--k-background-color))` is fine for tints (Badge
`subtle` does it), and for a token derived from another (`--k-border-shadow-color-active`
follows `--k-primary-color`).

### Token families

| Family          | Tokens                                                                                                                                                                                                          |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary         | `--k-primary-color`, `-hover`, `-active`, `-dark`, `-background`, `-background-light`                                                                                                                           |
| Secondary       | `--k-secondary-color`, `-hover`, `-active`, `-background`                                                                                                                                                       |
| Light           | `--k-light-color`, `-hover`, `-active`, `-background`                                                                                                                                                           |
| Warning         | `--k-warning-color`, `-hover`, `-active`, `-background`, `-background-light`, `-text`                                                                                                                           |
| Danger          | `--k-danger-color`, `-hover`, `-active`, `-background`                                                                                                                                                          |
| Success         | `--k-success-color`, `-hover`, `-active`, `-background`, `-background-light`                                                                                                                                    |
| Surface         | `--k-background-color`, `-dark`, `-light`, `-hover`, `-overlay`, `-disabled`                                                                                                                                    |
| Border / shadow | `--k-border-color`, `--k-border-color-hover`, `--k-border-color-disabled`, `--k-border-color-active`, `--k-border-shadow-color-active`, `--k-shadow-color`, `--k-shadow-color-hover`, `--k-shadow-color-active` |
| Overlay         | `--k-overlay-dark-weak`, `-medium`, `-strong`; `--k-overlay-light-weak`, `-medium`, `-strong`                                                                                                                   |
| Chart           | `--k-chart-color-1` … `-9`: series colours for `@kosmeo-ui/charts`, in order                                                                                                                                    |
| Text            | `--k-text-color`, `--k-text-color-secondary`, `--k-text-color-light`, `--k-text-color-link`, `--k-text-color-disabled`                                                                                          |
| Type scale      | `--k-text-size-sm`, `-md`, `-lg`, `-xl`, `-2xl`, `-3xl`                                                                                                                                                         |

### Picking a color

1. **Variant prop first** — `<Button variant="danger">`, `<Badge variant="success">`,
   `<Alert variant="warning">`. The component maps it to tokens.
2. **CSS var second** — `color: var(--k-text-color); background: var(--k-background-color-light);
border: 1px solid var(--k-border-color);`
3. **New token** — add it to `src/styles.css` under **both** `:root` and
   `[data-theme="dark"]`, in the matching family, `--k-` prefixed like every
   token so it can't collide with an app's own variables. Only reference
   tokens that exist.

### DON'T

- `color: #333;` → `var(--k-text-color)`
- `background: white;` → `var(--k-background-color-light)`
- `rgba(0, 0, 0, 0.1)` shadows → `var(--k-shadow-color*)` / `var(--k-overlay-dark-*)`
- `style={{ color: "#dc3545" }}` → `<Badge variant="danger">` or `var(--k-danger-color)`

## Shared types (`components/types.ts`)

```ts
type Variant =
  | "primary"
  | "secondary"
  | "light"
  | "danger"
  | "warning"
  | "success"
  | "custom"
  | "link";
type Size = "sm" | "md" | "lg";
type FlexAlign = "start" | "center" | "end" | "baseline" | "stretch";
type FlexJustify = "start" | "center" | "end" | "between" | "around";
```

`variant="custom"` is Badge-only (requires `color`). `variant="link"` is
Button-only.

## Component catalog

**Check this list before building anything.** If something close exists, extend
it (add a prop) instead of forking. When to use which, and why, is in the
[design guidelines](../../../packages/react/README.md#design-guidelines).

### Layout — `layout/`

| Component                     | Purpose                                                                   | Key props                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Page`                        | Outermost page shell                                                      | `fillHeight`, `padded`, `gap="none"\|"sm"\|"md"`, `maxWidth="none"\|"narrow"\|"default"\|"wide"`, `loading` (centered spinner)                                                                                                                                                                                                                                                                                                                                                                                                 |
| `AuthPage`                    | Centered card for login/consent/2FA views                                 | `title`, `subtitle`, `width="narrow"\|"wide"`, `footer`                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `Card`                        | Bordered content block                                                    | `header={{title, actions}}` or node, `progress={{current, total, label}}`, `footer`, `hoverable`, `onClick`, `padding="none"\|"small"\|"default"\|"large"`, `align`, `variant`                                                                                                                                                                                                                                                                                                                                                 |
| `BorderedSection`             | Titled region on a detail page                                            | `title`, `actions`, `layout="stack"\|"row"`, `gap="sm"\|"md"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `SectionHeader`               | Heading with extras                                                       | `title`, `subtitle`, `badges`, `preface`, `center`, `actions`, `leading`, `as="h1"…"h4"` (default `h3`), `dense`, `divider`                                                                                                                                                                                                                                                                                                                                                                                                    |
| `Centered`                    | Center a child in available space                                         | —                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `Row` / `Col`                 | Flex row / column                                                         | `size` (gap), `align`, `justify`, `wrap`; `Row` `inline`; `Col` `span="full"`, `divider="solid-top"`                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `AppTopBar` / `AppTopBarLink` | The app's top bar                                                         | `brand`, `actions` (theme toggle, user menu), `navLabel`; children are `AppTopBarLink as={NavLink} to icon` (`as` defaults to `a`, so an external `href` mixes in). The links fold behind a menu button whenever they don't fit between the brand and the actions (measured, and re-measured as links or actions change), and always at `NARROW_SCREEN` (≤768px); the menu closes on a link or Escape. Actions can shrink (`min-width: 0`), so an action that should truncate rather than overflow sets its own `min-width: 0` |
| `SectionLayout`               | Sidebar + content for a section, inside the app's body below the top bar  | `title`, `sidebar` (a `Sidebar`), `children` (the `<Outlet />`), `collapsedStorageKey` (remembers the collapse; pass an app's old key to keep users' choice). At `NARROW_SCREEN` the sidebar is a drawer with a backdrop, closed on a link or Escape and `inert` while closed. Its parent must be a flex container of bounded height                                                                                                                                                                                           |
| `SettingsGroup`               | One group of fields on a settings page: what it is for, beside its fields | `title`, `description`, `as="h2"…"h4"` (default `h3`), `children` (the fields). Stacks when the group itself is narrow, not the screen                                                                                                                                                                                                                                                                                                                                                                                         |

### Forms — `forms/`

| Component     | Purpose                                           | Key props                                                                                                                                                                 |
| ------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Form`        | `<form>` wrapper that checks its fields on submit | `onSubmit` (only once every field passes `required`, `pattern`, `minLength`, `type`, `min`/`max`), `error` (form-level banner, e.g. the server's 400), `id`, `noValidate` |
| `FormGrid`    | Responsive grid of fields or detail labels        | `columns={1\|2\|3\|4}` (default 2), `gap="sm"\|"md"\|"lg"`                                                                                                                |
| `FormActions` | Footer row of buttons outside a Modal             | `align="right"\|"between"\|"center"\|"left"\|"fill"`, `spacing`                                                                                                           |
| `FormError`   | Form-level error block                            | `children`                                                                                                                                                                |
| `DetailField` | Read-only label/value pair                        | `label`, `value`, `action`                                                                                                                                                |
| `InfoRow`     | Compact label/value                               | `label`, `value`, `layout="horizontal"\|"stacked"`                                                                                                                        |

### Inputs — `inputs/`

| Component                                   | Purpose                                       | Key props                                                                                                                                                                          |
| ------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Input`                                     | Text/number/email/…                           | `type`, `label`, `required`, `pattern`, `minLength`, `maxLength`, `placeholder`, `prefix`, `suffix`, `error` (also marks it `aria-invalid`), `helperText`, `showCharCount`, `size` |
| `TextArea`                                  | Multi-line text                               | Same shell props as `Input`                                                                                                                                                        |
| `Select`                                    | Value-typed dropdown                          | `options=[{value, label}]`, `value`, `onChange(value \| undefined)`, `placeholder`                                                                                                 |
| `MultiSelect`                               | Multi-value chips                             | `options`, `value`, `labelKey`, `onChange(values)`                                                                                                                                 |
| `SearchSelect`                              | Filterable single select over local options   | `options`, `value`, `getOptionLabel`, `getOptionKey`, `onSelect`, `renderOption`                                                                                                   |
| `Typeahead`                                 | Async/local search picker                     | `options`, `onSelect`, `value`, `labelKey` **or** `renderOption`, `onFilterChange`, `lazyLoad`, `showAll`                                                                          |
| `SearchList`                                | Search results list without an input shell    | Pair with a custom trigger                                                                                                                                                         |
| `LanguageSelect`                            | Language picker over `SUPPORTED_LANGUAGES`    | `value`, `onChange`, `includeNone`                                                                                                                                                 |
| `Checkbox` / `CheckboxGroup`                | One box / a set                               | Group: `name`, `options`, `values`, `onChange(values)`                                                                                                                             |
| `RadioGroup`                                | Radio set                                     | `name`, `options`, `value`, `onChange`                                                                                                                                             |
| `Switch`                                    | Toggle                                        | `checked`, `onChange`, `label`, `labelLocation`, `isLoading`, `size="sm"\|"md"`                                                                                                    |
| `PhoneInput`                                | E.164 phone with country                      | `CountryCode` type re-exported                                                                                                                                                     |
| `DateInput` / `DateTimeInput` / `TimeInput` | Date pickers                                  | DateInput: `yyyy-mm-dd` out; DateTimeInput: ISO timestamp out; TimeInput: `HH:mm`                                                                                                  |
| `Dropdown`                                  | Menu of actions; to pick a value use `Select` | `items=[{label, onClick, icon, variant="danger", disabled}]`, `label`, `icon`, `align="left"\|"right"`, `renderCaret`, `isOpen`, `onOpenChange`                                    |
| `ColorPicker`                               | Hex chooser                                   | For user-supplied data only                                                                                                                                                        |
| `RichTextEditor`                            | Tiptap WYSIWYG                                | Don't build custom Markdown UI                                                                                                                                                     |
| `FileUpload`                                | File input with list                          | `onFileSelect`, `multiple`, `accept`, `maxSize`, `allowDirectory`, `renderFiles`                                                                                                   |
| `FileDropZone`                              | Drag-and-drop target                          | `onFilesSelected`, `onError`, `maxFiles`, `accept`                                                                                                                                 |

### Buttons — `buttons/`

| Component    | Purpose                                      | Key props                                                                                           |
| ------------ | -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `Button`     | Text button                                  | `variant`, `size`, `isLoading`, `disabled`, `align`, `shadow`, `fullWidth`, `type`, `form`, `title` |
| `IconButton` | Button with a FontAwesome icon               | `ButtonProps` + `icon`, `spin` (turns the icon while what it started runs)                          |
| `RowActions` | Inline row of action buttons in a table cell | `align="start"\|"center"\|"end"`, `gap="xs"\|"sm"\|"md"`                                            |

### Overlays — `overlays/`

| Component           | Purpose                                    | Key props                                                                                                                                                                    |
| ------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Modal`             | Standard modal (focus trap, Escape closes) | `show`, `onClose`, `title`, `footerButtons=[…]`, `size="sm"\|"md"\|"lg"\|"full"` — its overlay is `z-index: 9999` in `document.body`; anything inside `#root` stays below it |
| `ConfirmationModal` | Confirm/cancel dialog with a danger button | `show`, `handleHide`, `handleConfirm`, `title`, `body` (string), `confirmButtonText`, `cancelButtonText`, `isLoading`, `error` (why the last confirm failed)                 |
| `Portal`            | Render into `document.body`                | Building block for Modal, Tooltip, Typeahead, SearchList, SearchSelect                                                                                                       |

### Theme — `theme/`

| Component       | Purpose                                     | Key props                                                                                                                       |
| --------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `ThemeProvider` | App-defined token values for light and dark | `theme={{ light, dark }}` — `ThemeTokens` by camelCased name; missing `…Hover`/`…Active` shades are mixed from the family color |

### Feedback — `feedback/`

| Component        | Purpose                                                                                  | Key props                                                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alert`          | Inline banner                                                                            | `variant`, `heading`, `dismissible`, `onDismiss`, `size`                                                                                                                                              |
| `Badge`          | Status pill                                                                              | `variant`, `size`, `pill` (default true), `subtle`, `color` (custom), `onRemove`, `startIcon`, `onClick`                                                                                              |
| `Spinner`        | Inline spinner                                                                           | `size`, `variant` — wrap in `<Centered>` for area loaders                                                                                                                                             |
| `Skeleton`       | Placeholder shaped like the content that is loading                                      | `shape="text"\|"circle"\|"block"`, `lines`, `width="sm"\|"md"\|"lg"\|"full"`, `size` (circle diameter, block height; a block without one fills its parent), `label` (announced; one per loading area) |
| `LoadingOverlay` | Blocking overlay                                                                         | `show`, `message`, `fullPage`                                                                                                                                                                         |
| `ProgressBar`    | Determinate progress                                                                     | `progress` (0–100), `showPercentage`                                                                                                                                                                  |
| `EmptyState`     | "No data" placeholder                                                                    | `layout="inline"\|"block"`, `icon`, `action` (block only)                                                                                                                                             |
| `Toaster`        | Where react-toastify's toasts show: bottom-right, above modals; errors stay until closed | None. One per app, at its root, instead of `ToastContainer`                                                                                                                                           |
| `Tooltip`        | Hover/focus tooltip around one element                                                   | `content`, `position`, `fullWidth`, `disabled`                                                                                                                                                        |

### Data display — `data-display/`

| Component                           | Purpose                                                                                      | Key props                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InfiniteScroll`                    | List-page workhorse: filters, sort, selection, load-more                                     | `menu` (`menu.titleAs` sets the title's element: `h1` when the list is the page, so no separate `SectionHeader`; default `h2`), `columns`, `data`, `rowKey`, `hasMore`, `isLoading`, `isLoadingMore`, `isReloading` (keeps the Refresh icon turning until the reload ends), `error` (a failed load shows "Couldn't load results" with a Try again button; without it the list reads as ended or empty), `onQueryChange` (the first page's `limit`, `sort`, `sortDir`, `filter[...]`), `onLoadMore`, `onReload`, `applyMode` (`immediate`, the default: filters apply as they change; or `manual`), `onRowClick`, `onAddNew`, `onDelete`, `onDownload`, `hideFilters`, `hideSelectColumn` |
| `TableFilters`                      | InfiniteScroll's filter bar on its own, for paged or other tables                            | `filters` (as `menu.filters`), `onChange(params)` (spread into `usePaginated`'s `params`), `applyMode`. Below 640px both fold the filters behind a "Filters (n)" toggle                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `Table`                             | Static table                                                                                 | `columns`, `rows`, `rowKey`, `onRowClick`, `emptyMessage` (replaces the whole table when `rows` is empty), `striped`, `bordered`, `hover`, `maxHeight`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `DataTable`                         | Table with a leading (selection) column — InfiniteScroll's body                              | `columns`, `rows` (`TableRow<T>[]`; with none it renders nothing), `isLoading` (keeps the header while the first rows load), `rowKey`, `leadingColumn`, `onRowClick`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `TableCellLink` / `TableCellButton` | Keyboard-reachable link or button in a row's primary cell (Table, DataTable, InfiniteScroll) | `TableCellLink as={Link} to` — `as` defaults to `a`; `TableCellButton onClick`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `StatCard`                          | KPI tile                                                                                     | `label`, `value`, `icon`, `iconVariant`, `trailing`, `href`, `onClick`, `compact`, `change={{value, label, upIsGood}}`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `SummaryRow`                        | Strip of label/value metrics                                                                 | `items: SummaryRowItem[]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `ListCard`                          | Card of label/value items                                                                    | `listTitle`, `items`, `headerActions`, `footerButtons`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ListRow`                           | Bare row with trailing actions                                                               | `actions`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `TagCard`                           | Titled set of tags                                                                           | `title`, `tags`, `color="primary"\|"secondary"`, `emptyText`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `ImagePreview`                      | Thumbnails with clear/change                                                                 | `previewUrls`, `onClear`, `onChange`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `ColorSwatch`                       | Color block for data-supplied colors                                                         | `color`, `size`, `bordered`, `title`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `AddressBlock`                      | Formatted postal address                                                                     | `address: AddressBlockAddress`, `label`, `variant="full"\|"compact"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `RecoveryCodeGrid`                  | 2FA recovery codes                                                                           | `codes`, `columns={1\|2\|3}`, `numbered`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `SecretDisplay`                     | Masked secret, reveal + copy                                                                 | `value`, `copyable`, `revealable`, `maskLength`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

`TableColumn<T>`: `title`, `dataKey`, `width`/`minWidth`/`maxWidth`, `align`,
`hidden`, `disableRowClick`, `headerElement`, `cellElement(row, index)`.

Give `Table`, `DataTable` and `InfiniteScroll` a `rowKey` (`(row) => row.id`) whenever a reload can
insert, remove or reorder rows. Without it rows are keyed by index, so a cell's state (an open
dialog, a typed value) passes to whichever record takes its place.

`onRowClick` is a mouse convenience — rows are not focusable. Give a clickable table a
`TableCellLink` (or `TableCellButton`, for a dialog) in the row's primary cell, with badges
and other extras outside it. Row click ignores clicks on any link, button or control in a
cell, so those need neither `stopPropagation` nor `disableRowClick`.

### Navigation — `navigation/`

| Component                                        | Purpose                        | Key props                                                                                                                                                                                                                                                       |
| ------------------------------------------------ | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tabs`                                           | Tab strip with optional panels | `tabs=[{key, label, content?, disabled?}]`, `active`, `onChange`, `stripOnly`                                                                                                                                                                                   |
| `TabButton`                                      | One tab-styled button          | `active`, `onClick`, `disabled`                                                                                                                                                                                                                                 |
| `Breadcrumbs`                                    | Path nav                       | `items=[{label, path, onClick?}]`                                                                                                                                                                                                                               |
| `Stepper`                                        | Multi-step progress            | `steps=[{key, label, icon?, status, clickable?}]`, `orientation`, `onStepClick`                                                                                                                                                                                 |
| `Pagination`                                     | Page controls for a paged list | `page`, `onPageChange`; numbered pages with `pageCount`, or, given `hasNextPage`, Previous / "Page N" ("of M" with `pageCount`) / Next for a cursor list; `total` + `pageSize` ("51–75 of 240"), `pageSizeOptions` + `onPageSizeChange`, `siblingCount`, `size` |
| `Sidebar` / `SidebarNavGroup` / `SidebarNavLink` | Section nav                    | `SidebarNavGroup label`; `SidebarNavLink as={NavLink} to icon` — `as` defaults to `a`                                                                                                                                                                           |

## Hooks (`src/hooks/`)

| Hook                  | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useInfiniteCursor`   | **Default** list fetching for `InfiniteScroll`, against the standard's cursor endpoints (`limit`, `cursor`, `sort`, `sortDir`, `filter[...]`, `includeArchived` in; `{ data, hasMore, limit, nextCursor, prevCursor }` out). Lifts the "Archived" filter to `includeArchived`. Takes `axiosInstance`, `endpoint`, `queryKey` (string or array), `orgId`, `initialLimit`, `includeTotal` (first page only, where the list offers it), `enabled`; returns `UseInfiniteReturn<T>`: `data`, `hasMore`, `total`, `isLoading`, `isLoadingMore`, `isReloading`, `error`, `onQueryChange`, `loadMore`, `reload` |
| `usePaginated`        | One page at a time from the same cursor endpoints, for `Pagination`'s Previous/Next mode: `nextCursor` leads on, `prevCursor` back, no jumping ahead. Takes `axiosInstance`, `endpoint`, `queryKey`, `initialPageSize`, `params` (sort, TableFilters' params; a change returns to page 1), `includeTotal`; returns `data`, `page`, `hasNextPage`, `hasPreviousPage`, `total` and `pageCount` (with `includeTotal`), `setPage`, `setPageSize`                                                                                                                                                            |
| `useLocalStorage`     | Typed localStorage with cross-tab sync                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `useFloatingPosition` | Anchor-relative positioning (Tooltip, SearchSelect)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `useOutsideClick`     | Click-outside detection                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `useListKeyboard`     | Arrow/Enter/Escape navigation for dropdown lists                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `useScrollIntoView`   | Scroll the highlighted item into view                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `useDebouncedValue`   | Debounce a value by N ms                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `useFocusTrap`        | Trap Tab focus in a container (Modal)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `useMediaQuery`       | Whether a media query matches, live; `false` on the server and while hydrating. `NARROW_SCREEN` is the breakpoint `SectionLayout` folds at, and below which `AppTopBar` always folds                                                                                                                                                                                                                                                                                                                                                                                                                    |

## When to extend vs. build new

1. **An existing component covers ~70%+** → use it; compose children, pass slots
   as props.
2. **A small variation** → add a prop (`size`, `variant`, `padding`, …) to the
   existing component.
3. **A genuinely new primitive** → new folder under the right bucket with
   `index.tsx` + `styles.css`, exported from the flat barrel with its props type.
4. **App-specific composition** → belongs in the app, built from these
   primitives — not in the library.

## Build

```sh
cd packages/react
npm run build    # tsc, then node scripts/copy-css.js (copies src/**/*.css to dist/)
npm run check    # tsc --noEmit, then the tests' tsconfig.spec.json
npm run test     # vitest run
npm run clean    # rm -rf dist tsconfig.tsbuildinfo
```

Or from the root: `npx nx run @kosmeo-ui/react:build`. `npm test`, `npm run check`,
`npm run lint` and `npm run format:check` are the gate. A change to a component or
hook comes with tests in `src/tests/` — the `test` skill and
[packages/react/src/tests/README.md](../../../packages/react/src/tests/README.md) say how to
write them.
Every change to the library needs a version plan: `npm run version-plan`.

## DO

- **Scan the catalog before writing a component.** Extend before forking.
- Default export the component, export `<Name>Props`, add both to the barrel.
- One `styles.css` per component, imported by its `index.tsx`; `k-` classes only.
- Pull every color from a token or a variant prop; add new tokens to both themes.
- Use `PropsWithVariant` / `PropsWithSize` and the shared `Variant` / `Size` types.
- Declare every runtime import in `package.json`.
- Run `npm run build` in the package after changing CSS — `tsc` alone doesn't
  copy it.

## DON'T

- Never inline `style={{}}` outside the cases above, or add new `style` props.
- Never hardcode hex/rgb/hsl or named colors.
- Never leave the extension off a relative import.
- Never style a class without the `k-` prefix, except third-party markup scoped under a
  `k-` class (`.k-editor-wrapper .tiptap`).
- Never import from an app package — the library has zero internal
  dependencies.
- Never put app concerns (routing, auth, HTTP clients) in a component; take
  callbacks, an `AxiosInstance` or an `as` element type as props instead.

## Related skills

- `comments` — comment rules for any code here.
