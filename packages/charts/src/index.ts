// The charts' ECharts registration runs with the first import of the package.
export { default as EChart } from "./components/eChart/index.js";
export { default as Chart } from "./components/chart/index.js";
export { default as ChartPanel } from "./components/chartPanel/index.js";
export {
  AreaChart,
  BarChart,
  Gauge,
  LineChart,
  PieChart,
} from "./components/chart/kinds.js";
export { formatAxisNumber, formatNumber } from "./format.js";
export { readChartTheme, UNREAD_THEME, useChartTheme } from "./theme.js";
export { MAX_SERIES, toOption } from "./options.js";
export { toChartData } from "./data.js";

export type { EChartProps } from "./components/eChart/index.js";
export type { ChartProps } from "./components/chart/index.js";
export type { ChartPanelProps } from "./components/chartPanel/index.js";
export type {
  AreaChartProps,
  BarChartProps,
  GaugeProps,
  LineChartProps,
  PieChartProps,
} from "./components/chart/kinds.js";
export type { ChartTheme } from "./theme.js";
export type {
  AreaSpec,
  BarSpec,
  CartesianSpec,
  ChartSpec,
  GaugeSpec,
  LineSpec,
  PieSpec,
} from "./options.js";
export type { ChartColumn, ChartData, ColumnType } from "./data.js";
