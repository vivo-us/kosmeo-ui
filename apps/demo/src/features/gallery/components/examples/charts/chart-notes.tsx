import {
  ChartPanel,
  Gauge,
  LineChart,
  type ChartData,
} from "@kosmeo-ui/charts";

const sales: ChartData = {
  columns: [
    { name: "month", type: "string" },
    { name: "revenue", type: "number" },
  ],
  rows: [
    ["Oct", 55_800],
    ["Nov", 63_400],
  ],
};

const unbooked: ChartData = {
  columns: [
    { name: "booked", type: "number" },
    { name: "quota", type: "number" },
  ],
  rows: [[null, 250_000]],
};

// Where a chart can't be drawn it says why, in place of the chart.
export const ChartNotes = () => (
  <div className="demo-chart-grid">
    <ChartPanel title="A column the data lacks">
      <LineChart data={sales} x="month" y={["profit"]} />
    </ChartPanel>
    <ChartPanel title="A gauge with no value">
      <Gauge data={unbooked} value="booked" max="quota" />
    </ChartPanel>
    <ChartPanel title="decimals={2.5}">
      <LineChart data={sales} x="month" y={["revenue"]} decimals={2.5} />
    </ChartPanel>
  </div>
);
