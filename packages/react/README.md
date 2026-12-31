<p align="center">
  <img src="https://raw.githubusercontent.com/vivo-us/kosmeo-ui/master/assets/kosmeo-banner.png" alt="Kosmeo — React UI components" width="720">
</p>

# @kosmeo-ui/react

React component library. All CSS classes use a `k-` prefix and are themed with CSS variables (light, and dark via
`data-theme="dark"` on `<html>`). `InfiniteScroll` with the `useInfiniteCursor` hook is the
standard list-page pattern: cursor-paginated fetching, sorting, filters and bulk selection in one
component.

Every component, with its source, is in the
[live demo](https://vivo-us.github.io/kosmeo-ui/components).

The component catalog with key props is in
[`.claude/skills/components/SKILL.md`](https://github.com/vivo-us/kosmeo-ui/blob/master/.claude/skills/components/SKILL.md).

## Install

```sh
npm install @kosmeo-ui/react react-toastify
```

Peer dependencies: `react` and `react-dom` 19, `@tanstack/react-query` 5 and `react-toastify` 11.
The app and the library must share one copy of react-query and of react-toastify; under Vite, add
both to `resolve.dedupe` with React. The
list hooks take the app's own `AxiosInstance`, so an app that uses them already has `axios`.

Components import their own stylesheets, so the app's bundler must handle CSS imports from
`node_modules` — Vite, Next.js and webpack with `css-loader` all do.

## Usage

```typescript
import {
  Button,
  Modal,
  InfiniteScroll,
  useInfiniteCursor,
} from "@kosmeo-ui/react";
import type { Variant, Size, TableColumn } from "@kosmeo-ui/react";

// Required in app entry point:
import "@kosmeo-ui/react/styles.css";
```

## Components

**Layout**: `Page`, `AuthPage`, `Card`, `BorderedSection`, `SectionHeader`, `Centered`, `Row`, `Col`, `AppTopBar` (its links fold into a menu when they don't fit), `SectionLayout`

**Forms**: `Form`, `FormGrid`, `FormActions`, `FormError`, `DetailField`, `InfoRow`

**Inputs**: `Input`, `TextArea`, `Select`, `MultiSelect`, `SearchSelect`, `Typeahead`,
`SearchList`, `LanguageSelect`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `PhoneInput`,
`DateInput` / `DateTimeInput` / `TimeInput`, `Dropdown`, `ColorPicker`, `RichTextEditor`,
`FileUpload`, `FileDropZone`

**Buttons**: `Button`, `IconButton`, `RowActions`

**Overlays**: `Modal`, `ConfirmationModal`, `Portal`

**Feedback**: `Alert`, `Badge`, `Spinner`, `Skeleton`, `LoadingOverlay`, `ProgressBar`, `EmptyState`,
`Toaster`, `Tooltip`

Charts and chart panels are in [`@kosmeo-ui/charts`](../charts/README.md).

**Data display**: `InfiniteScroll`, `Table` (with `TableCellLink`, `TableCellButton`), `DataTable`, `StatCard`, `SummaryRow`, `ListCard`,
`ListRow`, `TagCard`, `ImagePreview`, `ColorSwatch`, `AddressBlock`, `RecoveryCodeGrid`,
`SecretDisplay`

**Navigation**: `Tabs`, `TabButton`, `Breadcrumbs`, `Stepper`, `Sidebar` (with `SidebarNavGroup`,
`SidebarNavLink`)

## Toasts

Render one `Toaster` at the app's root, in place of react-toastify's `ToastContainer`, and raise
toasts with react-toastify's own `toast`:

```tsx
import { Toaster } from "@kosmeo-ui/react";
import { toast } from "react-toastify";

<QueryClientProvider client={queryClient}>
  <App />
  <Toaster />
</QueryClientProvider>;

toast.success("Settings saved");
```

It takes no props, so toasts look and behave the same in every app: bottom-right, newest first and
in the theme's colours. A click closes a toast. An error stays until then, even with an `autoClose`
of its own; the rest close after 5 seconds, or after the `autoClose` they set.

Errors that stay can pile up, so give one that can repeat, such as a failed request, a `toastId`:
while it is open, the same id isn't shown twice.

`Toaster` renders into `document.body`, above any open modal. A `ToastContainer` inside `#root`
can't be: `styles.css` isolates `#root`, so its toasts sit dimmed behind a modal whatever their
`--toastify-z-index`. Remove every other `ToastContainer` too. Two of them share one id, and when
one unmounts the other stops showing toasts.

## Design guidelines

When to use what, and why.

### Buttons

- **The primary button is always rightmost**, on pages, in forms and in modals. `FormActions` and
  `Modal`'s `footerButtons` sit on the right and keep the order you give them, so put Cancel first
  and the primary button last. With one rule everywhere, people never have to look for the button
  that finishes the job.

### Forms

- **Mark required fields, and only those.** Set `required` on the field: it adds the asterisk and
  tells screen readers. Don't write "(optional)" in a label. Every required field is marked, so an
  unmarked one is already known to be optional.

### Modals

- **A modal that holds a form takes `dismissible={false}`.** By default, Escape or a click on the
  backdrop closes a modal, and in a form that throws away everything typed. With it off, only the
  modal's own buttons close it, so always include a Cancel button. Leave the default on a modal that
  only shows information, where nothing is lost.
- **No multi-step flows in a modal.** Use a page with a `Stepper`. A modal has no address to link or
  come back to, closing it loses every step, and it covers the page people may need to check.

### Loading

- **Use a `Skeleton` where you know the shape of what's coming**, such as a table, a card or a list,
  so the page doesn't jump when it arrives. Keep the headings and labels you already have and stand
  in only for the data. Use a `Spinner` for everything else, never both in one place.
- **Give one `Skeleton` per loading area a `label`** ("Loading customers"). The shapes
  themselves are silent to screen readers.

### Toasts

- **Toasts are always bottom-right**, so people learn one place to look. `Toaster` sets this; don't
  pass a `position` to a toast.
- **An error stays until someone closes it**; every other toast closes after 5 seconds. Someone who
  looked away still finds out that something failed, and has time to read why.

## Shared Types

```typescript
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
```

`variant="custom"` is Badge-only (with a `color` prop); `variant="link"` is Button-only.

## Theming

Theme tokens are defined in `src/styles.css` on `:root` (light) and `[data-theme="dark"]`. Import
`styles.css` in your app entry point and override the variables to customize the theme. Every token
is `--k-` prefixed (`--k-primary-color`, `--k-text-color`) so it can't collide with your app's own
variables.

`ThemeProvider` does the overriding from React, with each token named in camelCase
(`primaryColor` for `--k-primary-color`) and typed:

```ts
import type { Theme } from "@kosmeo-ui/react";

export const theme: Theme = {
  light: {
    primaryColor: "#0f766e",
    primaryColorText: "#0f766e",
    backgroundColor: "#f6faf9",
  },
  dark: {
    primaryColor: "#2dd4bf",
    primaryColorText: "#5eead4",
    backgroundColor: "#0b1513",
  },
};
```

```tsx
import { ThemeProvider } from "@kosmeo-ui/react";

<ThemeProvider theme={theme}>
  <App />
</ThemeProvider>;
```

Its rules outrank `styles.css` whatever order the CSS loads in. Tokens you leave out keep the
library's values. A `primaryColor`, `secondaryColor`, `warningColor`, `dangerColor` or
`successColor` without its `…Hover`/`…Active` shades gets them mixed from it. The `…Text` tokens
are tuned for contrast against the page, so set them yourself when you change a family's color.
Switching between light and dark is still `data-theme` on `<html>`.

`styles.css` is a global base, not only tokens: it also resets `html`, `body`, headings, links,
form-control fonts and scrollbars. Import it once, in the app's entry point.

## Commands

```bash
npm run build    # Compile TypeScript + copy CSS to dist/
npm run check    # Type-check without emitting
npm run clean    # Remove dist/
```

## License

Apache-2.0
