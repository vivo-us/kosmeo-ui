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

**Layout**: `Page`, `AuthPage`, `Card`, `BorderedSection`, `SectionHeader`, `Centered`, `Row`, `Col`, `AppTopBar` (its links fold into a menu when they don't fit), `SectionLayout`, `SettingsGroup`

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

When to use what, and why. The
[live demo](https://vivo-us.github.io/kosmeo-ui/components) shows the main ones as do's and don'ts,
under the component each is about.

### Page layout

- **Give a page one main job**, read top to bottom in a single column (`Page`).
- **Put content in a container**, a `Card` or `BorderedSection`, rather than loose on the page's
  background, and use the container's own `title` instead of a heading above it.
- **Pick the layout by the kind of page.** A list is an `InfiniteScroll` at full width. A detail
  page is a `SectionHeader as="h1"` over `BorderedSection`s. A settings page is a `SettingsGroup` for
  each group of fields: what they're for in a narrow column, beside the fields. A dashboard is a
  `maxWidth="wide"` page of two or three equal columns.
- **Keep one density per page.** Don't mix tight and loose spacing.
- **Show at most one `Badge` per table row.** With several, none stands out.

### Buttons

- **The primary button is always rightmost**, on pages, in forms and in modals. `FormActions` and
  `Modal`'s `footerButtons` sit on the right and keep the order you give them, so put Cancel first
  and the primary button last. With one rule everywhere, people never have to look for the button
  that finishes the job.
- **Use one primary button per view**, for the main thing people come to do. Every other action is
  `secondary`, `light` or `link`. An open modal has a primary button of its own, and not every page
  needs one.
- **Don't put primary buttons in table rows.** Use `IconButton`s in `RowActions`, or one `Dropdown`.
- **Put more than three related actions in a `Dropdown`.**
- **Keep `variant="danger"` for actions that destroy something**, and never on an icon alone: the
  label has to say what goes.
- **Label a button with a verb and a noun**, in sentence case: "Save changes", not "Submit", "OK" or
  "Yes". Cancel, Close and Delete are clear on their own.
- **Give an icon-only button a `Tooltip`** as well as its `aria-label`, and an icon people already
  know.

### Dropdowns

- **To pick a value, use `Select`** (`MultiSelect` for several, `SearchSelect` for a long list). **To
  choose an action, use `Dropdown`.** It takes its actions as `items` and draws the rows itself, so
  every menu looks the same.

### Forms

- **Mark required fields, and only those.** Set `required` on the field: it adds the asterisk and
  tells screen readers. Don't write "(optional)" in a label. Every required field is marked, so an
  unmarked one is already known to be optional.
- **Put one field on each row.** Short ones that belong together, such as city, state and ZIP, can
  share a row in a `FormGrid`.
- **Give every field a `label` of one to three words.** A placeholder isn't a label: it goes as soon
  as someone types. Put what people need to know in `helperText`, not in a tooltip.
- **Group related fields under a heading**, with a `BorderedSection`.
- **Use a `RadioGroup` for two or three options and a `Select` for more than five.** Four or five can
  be either.
- **Never show an error by colour alone.** Say what is wrong in the field's `error`.
- **Set `isLoading` on the submit button while it saves**, so the form can't be sent twice. Don't
  keep the button disabled until a long form is valid: what's missing may be off screen.
- **Focus the first field when a form opens.** `Modal` does this itself; on a page, set `autoFocus`.
- **A form of fewer than five fields fits in a `Modal`.** A longer one gets a page.
- **Don't add a button that resets or clears a whole form.** It sits beside the submit button, and
  one wrong click loses everything typed. Cancel, a "Clear filters" and the × in a search field are
  fine.

When to check a field is up to your app. `Form` checks `required`, `pattern`, `type`, lengths and
limits on submit, and unmarks each field as it's fixed. To check sooner, or to say what is wrong,
set the field's `error` yourself.

### Modals

- **Use a modal for three things only**: to confirm an action with real consequences, for a short
  task that needs nothing from the page behind it, or for information people need before they can go
  on. Don't use one for field errors, messages that can wait, tasks people repeat all day, large
  tables or announcements.
- **A modal that holds a form takes `dismissible={false}`.** By default, Escape or a click on the
  backdrop closes a modal, and in a form that throws away everything typed. With it off, only the
  modal's own buttons close it, so always include a Cancel button. Leave the default on a modal that
  only shows information, where nothing is lost.
- **No multi-step flows in a modal.** Use a page with a `Stepper`. A modal has no address to link or
  come back to, closing it loses every step, and it covers the page people may need to check.
- **Keep it open until the save succeeds.** While you wait, set `isLoading` on the primary button and
  disable Cancel, since closing wouldn't stop the request. Then close the modal and show a success
  toast. For a job that takes minutes, close once the server has accepted it.
- **Show a failed save in the modal, not in a toast**, and keep what was typed. Put a `FormError` at
  the top (`ConfirmationModal` takes an `error`), and set `error` on the fields the server names. If
  your HTTP client toasts every failed request, let these skip it. Toast an error only when there is
  nowhere on screen to show it, such as a failed background job.
- **Size it to its content**: `sm` for a sentence, `md` for a short form, `lg` for a small table. Go
  up a size rather than scroll a lot, and never scroll sideways. Content that outgrows `lg` usually
  belongs on a page; ask that first before reaching for `full`.
- **Open one modal at a time**, never one from inside another.
- **Name the task in the title, and repeat its verb on the primary button**: "Add a note", "Add
  note".

### Confirmations

- **Confirm only what destroys work, can't be undone or costs money.** People asked too often click
  through without reading. Where you can offer Undo, do that instead.
- **Name the item and what will happen**: "This deletes Northwind Labs and its 12 orders", never only
  "Are you sure?".
- **Name both buttons for what they do**: "Delete customer" and "Keep customer", not Yes and No.
- **Keep `confirmationText`, which makes people type a name, for the rare deletes that matter most.**

### Messages and toasts

- **Match the message to how urgent it is**, from quietest to loudest: the field's own message, an
  `Alert` beside the content, a toast, an `Alert` at the top of the page, a modal.
- **Show the result of an action where the person is working.**
- **Use a toast for a short confirmation**, three lines at most. When someone has to fix an error, a
  toast is never the only place it shows.
- **Toasts are always bottom-right**, so people learn one place to look. `Toaster` sets this; don't
  pass a `position` to a toast.
- **An error toast stays until someone closes it**; every other toast closes after 5 seconds. Someone
  who looked away still finds out that something failed, and has time to read why. Pass
  `autoClose: false` to a toast with a button in it, so it can't go before it's used.
- **Show one page-level `Alert` at a time**, at the top of the content.
- **Keep each colour's meaning**: `danger` is for something wrong or destructive, never for emphasis.
- **Say how to fix it**, in plain words, with no error codes.

### Loading

- **Match what you show to the wait**: under a second, nothing; up to ten seconds, a `Skeleton`, a
  `Spinner` or a button's `isLoading`; longer, a `ProgressBar` with a percentage or a count.
- **Use a `Skeleton` where you know the shape of what's coming**, such as a table, a card or a list,
  so the page doesn't jump when it arrives. Keep the headings and labels you already have and stand
  in only for the data. Use a `Spinner` for everything else, never both in one place.
- **Give one `Skeleton` per loading area a `label`** ("Loading customers"). The shapes
  themselves are silent to screen readers.
- **Use a `LoadingOverlay` only when nothing under it can be used**, and pass `fullPage={false}`
  unless that is the whole page.
- **Let people leave a job that takes minutes**, and tell them when it's done.

### Empty states

- **Put an `EmptyState` in place of the content.** An empty table goes, headers and all.
- **Say which kind of empty it is.** Nothing yet: explain what goes here and offer to add the first.
  No results: suggest clearing the filters. No access, or an error: say why and what to do next.
- **Offer one action at most**, and none when there is nothing useful to do.

### Tabs

- **Use `Tabs` for separate groups of content about one thing**, such as Details, Activity and
  Settings, with the most used first. Don't split what people need to compare, or hide a modal's
  form fields behind them.
- **Keep tabs few**, in one row, with labels of one or two words.
- **Don't mix tabs that change the page's address with tabs that only switch content.**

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
