<p align="center">
  <img src="assets/kosmeo-banner.svg" alt="Kosmeo — React UI components" width="720">
</p>

# kosmeo-ui

UI packages for VIVO's React apps: the components, theming and list hooks that every VIVO service
UI is built from. κοσμέω — "I arrange, I adorn".

**[Live demo](https://vivo-us.github.io/kosmeo-ui/)**: every component on mocked data, each with
its source. It's rebuilt from `master` on every merge, so its sidebar flags a package with changes
not yet released to npm.

## Packages

| Package                                | Published | Description                                                                                       |
| -------------------------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| [`@kosmeo-ui/react`](packages/react)   | npm       | React 19 component library, themed with CSS variables (light/dark via `data-theme` on `<html>`)   |
| [`@kosmeo-ui/charts`](packages/charts) | npm       | Line, area, bar, pie and gauge charts (ECharts) and chart panels, in the `@kosmeo-ui/react` theme |
| [`@kosmeo-ui/demo`](apps/demo)         | No        | Demo app: every component on mocked data, run with `npm run demo`                                 |

## Getting started

```sh
npm install @kosmeo-ui/react
```

Then import the stylesheet once, in the app's entry point:

```tsx
import "@kosmeo-ui/react/styles.css";
```

The [package README](packages/react/README.md) covers peer dependencies, components and theming.

### Developing

```sh
npm ci
npm run build                 # every package, through Nx
npm run check                 # type-check
npm run demo                  # demo app (apps/demo) on the Vite dev server
```

`apps/` holds the demo app and `assets/` the logos. See [CONTRIBUTING.md](CONTRIBUTING.md) for the
checks to run before a pull request and how releases work.

## Documentation

- [`@kosmeo-ui/react`](packages/react/README.md): install, components and theming.
- [`@kosmeo-ui/charts`](packages/charts/README.md): charts and chart panels.
- [Changelog](packages/react/CHANGELOG.md) for `@kosmeo-ui/react`.
- [CONTRIBUTING.md](CONTRIBUTING.md): development, releases and the logos.

## Current state

- `@kosmeo-ui/react` 2.x: layout, form, input, button, overlay, feedback, data-display and
  navigation components, light and dark themes, and list hooks for `InfiniteScroll` and
  `Pagination`.
- `@kosmeo-ui/charts` 0.x: line, area, bar, pie and gauge charts from columns and rows, `EChart`
  for any other ECharts option, and `ChartPanel`.
- `InfiniteScroll`, `useInfiniteCursor` and `usePaginated` speak the VIVO API standard's
  pagination and filtering (standards 5.15): `limit`, `cursor`, `sort`, `sortDir`, `filter[...]`
  and `includeArchived`, against `{ data, hasMore, limit, nextCursor, prevCursor }` responses, with
  `total` where a list offers `includeTotal`.
- Not yet: the client doesn't enforce the standard's filter limits (500 characters a value, 100
  values per `in`, 20 clauses); the API refuses a query over them.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
