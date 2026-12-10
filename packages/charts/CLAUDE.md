# CLAUDE.md - @kosmeo-ui/charts

ECharts charts and `ChartPanel` for `@kosmeo-ui/react` apps. Same conventions as
`packages/react` (see its CLAUDE.md and the `components` skill): `k-` classes, `--k-` tokens,
`"use client"` on component and hook files, fully specified `.js` imports.

## Structure

```
src/
├── index.ts                  # The public API
├── data.ts                   # ChartData, ChartColumn, toChartData
├── format.ts                 # formatNumber, formatAxisNumber, formatDateLabel
├── theme.ts                  # useChartTheme: --k-chart-color-* and text/border tokens, live
├── echarts.ts                # Registers the chart types used (tree-shaken), exports init
├── options.ts                # ChartSpec types and toOption (spec + data + theme → option), pure
└── components/
    ├── eChart/               # EChart: instance lifecycle, resize, setOption
    ├── chart/                # Chart (spec-driven) and kinds.tsx: LineChart … Gauge
    └── chartPanel/           # ChartPanel
```

- `options.ts` holds the logic and most tests (`src/tests/options.unit.test.ts`); components stay
  thin. Tests mock ECharts with `src/tests/support/echartsMock.ts`, as jsdom has no canvas.
- Colours come only from theme tokens; a new one goes in `@kosmeo-ui/react`'s `styles.css` and
  `tokens.ts`.
- `echarts` and `@kosmeo-ui/react` are peers: the app shares one copy of each (ECharts'
  registry is global). Tests read `@kosmeo-ui/react` from source (`vitest.config.ts`).
