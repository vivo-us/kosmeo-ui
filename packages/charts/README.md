<p align="center">
  <img src="https://raw.githubusercontent.com/vivo-us/kosmeo-ui/master/assets/kosmeo-banner.png" alt="Kosmeo — React UI components" width="720">
</p>

# @kosmeo-ui/charts

Charts for apps built on [`@kosmeo-ui/react`](../react/README.md): line, area, bar, pie and gauge
charts drawn with [Apache ECharts](https://echarts.apache.org), in the theme's colours, redrawn when
the page switches between light and dark; and `ChartPanel`, the bordered panel a dashboard shows
each chart in. A package of its own, so ECharts ships only to apps that draw charts.

The [live demo](https://vivo-us.github.io/kosmeo-ui/)'s dashboard shows them, and its
[chart library](https://vivo-us.github.io/kosmeo-ui/charts) shows each one with its do's and don'ts.

## Install

```sh
npm install @kosmeo-ui/charts @kosmeo-ui/react echarts
```

Peer dependencies: `@kosmeo-ui/react` 2 (its `styles.css` holds the theme the charts read),
`echarts` 6 and `react` 19. Components import their own stylesheets, as `@kosmeo-ui/react`'s do.

## Data

Every chart draws a `ChartData`: named, typed columns and rows of values, the shape a query result
has. A column's type picks its axis: `date` and `timestamp` a time axis, `number` a value axis, and
anything else categories. Props name the columns to draw.

```ts
import type { ChartData } from "@kosmeo-ui/charts";

export const sales: ChartData = {
  columns: [
    { name: "month", type: "string" },
    { name: "region", type: "string" },
    { name: "revenue", type: "number" },
  ],
  rows: [
    ["Jan", "EU", 120],
    ["Jan", "US", 200],
    ["Feb", "EU", 140],
    ["Feb", "US", 230],
  ],
};
```

`toChartData` makes it from a list of objects, such as a REST response: a column's value is the
property of its name, or what its `get` returns.

```tsx
import { toChartData } from "@kosmeo-ui/charts";

const orders = [
  { day: "2026-05-01", total: { amount: 12 } },
  { day: "2026-05-02", total: { amount: 30 } },
];

export const data = toChartData(orders, [
  { name: "day", type: "date" },
  { name: "total", type: "number", get: (order) => order.total.amount },
]);
```

## Charts

```tsx
import { BarChart, ChartPanel, LineChart } from "@kosmeo-ui/charts";

<ChartPanel title="Revenue by region" status="Updated 10:42">
  <BarChart data={sales} x="month" y={["revenue"]} series="region" stacked />
</ChartPanel>;

<LineChart
  data={sales}
  x="month"
  y={["revenue"]}
  series="region"
  ariaLabel="Revenue"
/>;
```

| Component   | Draws                                                      | Props beyond `data`, `ariaLabel`, `className`                              |
| ----------- | ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| `LineChart` | A line per `y` column (and per `series` value)             | `x`, `y`, `series`, `rightAxis`, `legend`, `decimals`                      |
| `AreaChart` | Lines with the area below filled                           | As `LineChart`, and `stacked`                                              |
| `BarChart`  | Bars per `x`, grouped or stacked                           | As `LineChart`, and `stacked`, `horizontal`                                |
| `PieChart`  | A slice per row                                            | `label`, `value`, `donut`, `legend`, `decimals`                            |
| `Gauge`     | The first row's value as an arc, with an optional target   | `value`, `max`, `min` (a column or a number), `target`, `unit`, `decimals` |
| `Chart`     | Any of the above from a `ChartSpec` (`{ type: "bar", … }`) | `spec`                                                                     |
| `EChart`    | Any ECharts option                                         | `option`                                                                   |

- A chart shows at most nine series or slices, one per theme colour: past that, the eight largest
  keep their own and the rest are summed into a grey "Other".
- `series` splits each `y` column into one series per value of that column. `rightAxis` draws the
  `y` columns it names against a second axis on the right; each axis stacks apart.
- A `date` is a day, placed and labelled at its UTC midnight in every time zone; a `timestamp` is
  an instant, labelled in the viewer's time zone.
- A category axis lists its categories in the order the rows first name them.
- A prop naming a column the data lacks, or a gauge with no value, shows a note saying so instead
  of a chart.
- A chart fills its parent's height, at least 240px; size it with `className`, or put it in a
  `ChartPanel`. `ariaLabel` names it for screen readers, which can't read its canvas.
- `data` and `spec` are compared by value: an equal copy built on each render doesn't redraw the
  chart, so a series hidden from its legend stays hidden.
- `decimals` is a whole number from 0 to 20; any other shows a note instead of the chart.
- Every label on a value axis, or round a gauge's arc, takes one form: compact (250K, 1.2M) when
  the axis reaches 10,000 (a stack by its total), else in full with `decimals`.
  `formatAxisNumber(value, decimals, scale)` gives that label for an `EChart` of your own, `scale`
  being the axis's largest absolute value.

`EChart` sets its `option` whole whenever it changes, resizes with its box, and reads no theme: take
the colours from `useChartTheme()`, which is `UNREAD_THEME` until it has read the page after mount
(skip drawing until then). Line, bar, pie and gauge charts are registered with ECharts; register any
other with `use` from `echarts/core`.

## ChartPanel

A bordered panel that takes its parent's height (a dashboard's grid cell), with the chart filling
its body.

| Prop      | Shows                                                                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`   | The heading, `h3` unless `as` says otherwise; it names the panel's region                                                                      |
| `status`  | Beside the title, cut short first: "Updated 10:42", a stale mark                                                                               |
| `actions` | At the header's right: refresh, edit or menu buttons. Below `foldActionsBelow` px wide (480; 0 never) they fold behind a "More actions" button |
| `loading` | A spinner: in the header over content or a message it keeps, else in the body                                                                  |
| `message` | In the body instead of the chart: an error, or why there is nothing                                                                            |
| `footer`  | A note under the body: "Showing the first 1,000 rows."                                                                                         |

## Design guidelines

When to use what, and why. Empty, failed and loading panels follow
[`@kosmeo-ui/react`'s guidelines](../react/README.md#design-guidelines) too.

- **Pick the chart by the question it answers**:

  | Question                               | Use                                  |
  | -------------------------------------- | ------------------------------------ |
  | Which is bigger?                       | `BarChart`                           |
  | How has it changed over time?          | `LineChart`                          |
  | How have the parts of a total changed? | `AreaChart` or `BarChart`, `stacked` |
  | What share does each have now?         | `PieChart`                           |
  | How close is it to a target?           | `Gauge`                              |
  | What is the number?                    | `StatCard`, from `@kosmeo-ui/react`  |

- **Start bars and areas at zero**, as these charts do: their size is the value. In an `EChart` of
  your own, only a line may start higher.
- **Keep a pie to five or six slices**, with the rest summed as "Other", or use a horizontal
  `BarChart`. The nine a pie can draw is a limit, not a target.
- **Type dates as `date` and instants as `timestamp`**, so a line's points sit at their own time
  rather than evenly spaced.
- **Leave a gap where data is missing.** Give the missing day a row with `null`: a day with no row is
  drawn over as if it had been measured. Bars are always evenly spaced, so they need the row too.
- **Keep a series the same colour across a dashboard.** Colours are given out in order, so list `y`
  and the rows in the same order in every chart.
- **Don't give a series a red, amber or green of your own unless it is a status**: they say bad,
  warning and good. The theme's chart colours, given out in order, are fine for any series.
- **Put the key numbers first on a dashboard**, in `StatCard`s or a `SummaryRow`, with the most
  important top left. Show few.
- **Write titles in plain words, with the unit**: "Revenue by month (USD)".
- **Keep the chart while it reloads.** Set `loading` and leave the children in place: the spinner
  moves to the header.
- **Say why there is no chart**, in `message`. Bare axes could mean no orders, a failed query or a
  filter that matches nothing.
- **Take an `EChart`'s colours from `useChartTheme()`**, so it follows light and dark.
- **Give every chart an `ariaLabel`.** A screen reader can't read its canvas.

## Theming

The series colours are `@kosmeo-ui/react`'s `--k-chart-color-1` to `--k-chart-color-9`, light and
dark (`chartColor1`… in its `ThemeProvider`); text, axes and tooltips take its text, border and
background tokens. A chart reads them after it mounts, so it server-renders, and again when
`data-theme` on `<html>` changes or the nearest `ThemeProvider`'s theme does.

## License

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
