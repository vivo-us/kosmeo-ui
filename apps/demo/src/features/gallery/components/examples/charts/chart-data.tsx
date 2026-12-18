import {
  ChartPanel,
  LineChart,
  toChartData,
  type ChartData,
} from "@kosmeo-ui/charts";

// Named, typed columns and rows of values: the shape a query result has.
const signups: ChartData = {
  columns: [
    { name: "month", type: "string" },
    { name: "signups", type: "number" },
  ],
  rows: [
    ["Jul", 310],
    ["Aug", 342],
    ["Sep", 398],
    ["Oct", 377],
    ["Nov", 451],
  ],
};

// A REST response: a list of objects, one value nested.
const invoices = [
  { issued: "2026-11-02", total: { amount: 1_280 } },
  { issued: "2026-11-09", total: { amount: 2_210 } },
  { issued: "2026-11-16", total: { amount: 1_640 } },
  { issued: "2026-11-23", total: { amount: 2_905 } },
  { issued: "2026-11-30", total: { amount: 2_470 } },
];

// A column takes the property of its name, or what its `get` returns.
const billed = toChartData(invoices, [
  { name: "issued", type: "date" },
  { name: "amount", type: "number", get: (invoice) => invoice.total.amount },
]);

export const ChartDataExample = () => (
  <div className="demo-chart-grid">
    <ChartPanel title="ChartData">
      <LineChart data={signups} x="month" y={["signups"]} />
    </ChartPanel>
    <ChartPanel title="toChartData">
      <LineChart data={billed} x="issued" y={["amount"]} />
    </ChartPanel>
  </div>
);
