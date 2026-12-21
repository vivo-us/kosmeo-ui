import { Table, type TableColumn } from "@kosmeo-ui/react";
import {
  ChartPanel,
  formatAxisNumber,
  formatNumber,
  LineChart,
  toChartData,
} from "@kosmeo-ui/charts";

const VALUES = [7, 0.125, 1234.5, 98_765, 4_250_000, null];

const columns: TableColumn<number | null>[] = [
  { title: "Value", cellElement: (v) => String(v) },
  { title: "formatNumber(v)", cellElement: (v) => formatNumber(v) },
  { title: "formatNumber(v, 1)", cellElement: (v) => formatNumber(v, 1) },
  {
    title: "formatAxisNumber(v)",
    cellElement: (v) => (v === null ? "" : formatAxisNumber(v)),
  },
  // As on an axis reaching the largest value: every label compact.
  {
    title: "formatAxisNumber(v, undefined, 4_250_000)",
    cellElement: (v) =>
      v === null ? "" : formatAxisNumber(v, undefined, 4_250_000),
  },
];

// Large numbers: the axis is compact (2M), the tooltip exact.
const pageViews = toChartData(
  ["Jul", "Aug", "Sep", "Oct", "Nov"].map((month, m) => ({
    month,
    views: 1_840_000 + 412_345 * m,
    conversion: 0.0312 + 0.00271 * m,
  })),
  [
    { name: "month", type: "string" },
    { name: "views", type: "number" },
    { name: "conversion", type: "number" },
  ]
);

export const NumberFormats = () => (
  <>
    <div className="demo-chart-grid">
      <ChartPanel title="Compact axis labels">
        <LineChart data={pageViews} x="month" y={["views"]} />
      </ChartPanel>
      <ChartPanel title="decimals={4}">
        <LineChart data={pageViews} x="month" y={["conversion"]} decimals={4} />
      </ChartPanel>
    </div>
    <Table columns={columns} rows={VALUES} bordered />
  </>
);
