## 0.2.0 (2026-12-31)

### 🚀 Features

- `formatAxisNumber` takes the axis's largest value as `scale`, and every value axis, gauges' included, labels all its ticks in one form, full or compact. ([#54](https://github.com/vivo-us/kosmeo-ui/pull/54))

### 🩹 Fixes

- `Gauge` marks its target with a tick across the arc, set in a gap cut in the arc, rather than a needle; centres a smaller value with the target named in the arc's open bottom; and in a small chart shows only the end labels, with smaller text in the smallest. ([#54](https://github.com/vivo-us/kosmeo-ui/pull/54))

### 🧱 Updated Dependencies

- Updated @kosmeo-ui/react to 3.0.0

### ❤️ Thank You

- Cameron Perera @cameronperera-vivo

## 0.1.0 (2026-12-10)

### 🚀 Features

- The first release of `@kosmeo-ui/charts`: line, area, bar, pie and gauge charts drawn with ECharts from columns and rows (`toChartData` makes them from a list of objects), in the theme's colours and redrawn when it switches between light and dark; `EChart` for any other ECharts option; and `ChartPanel`, a dashboard panel with a title, status, actions, loading and message states. ([#48](https://github.com/vivo-us/kosmeo-ui/pull/48))

### 🩹 Fixes

- A `date` x sits at its UTC midnight on a time axis in every time zone, where its label says it is; a `timestamp` on a category axis is labelled in the viewer's time zone. A category axis lists its categories in the order the rows first name them, in line and area charts as in bar charts, and each line visits them in that order. A stacked horizontal bar chart stacks every column in one stack, `rightAxis` ones included. A `decimals` other than a whole number from 0 to 20 shows a note in place of the chart. Charts render on the server and hydrate without reading the page's styles (`useChartTheme()` is `UNREAD_THEME` until it reads them after mount), take a `ThemeProvider`'s colours on the first mount and again when its theme changes, and don't redraw for equal `data` built anew, so a series hidden from the legend stays hidden. ECharts no longer logs a notice about `containLabel`. ([#51](https://github.com/vivo-us/kosmeo-ui/pull/51))

  `ChartPanel` shows its header spinner while loading over a message too, and treats `false` or `""` children, status and footer as nothing. Its folded actions keep their state as the panel narrows and widens, and the "More actions" menu stays open while a `Dropdown` among them opens. Taking an action, or tabbing past the menu's first or last action, closes the menu and puts focus back on "More actions". The menu opens under its trigger on pages with a scrollbar too.

### 🧱 Updated Dependencies

- Updated @kosmeo-ui/react to 2.1.0

### ❤️ Thank You

- Aaron Leman
- Cameron Perera @cameronperera-vivo