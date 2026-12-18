import { BarChart, ChartPanel, toChartData } from "@kosmeo-ui/charts";

const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
const REGIONS = ["Americas", "EMEA", "APAC"];

const bookings = toChartData(
  QUARTERS.flatMap((quarter, q) =>
    REGIONS.map((region, r) => ({
      quarter,
      region,
      bookings: 140_000 / (r + 1) + 22_000 * q * (r + 1),
    }))
  ),
  [
    { name: "quarter", type: "string" },
    { name: "region", type: "string" },
    { name: "bookings", type: "number" },
  ]
);

const customers = toChartData(
  [
    { month: "Jul", added: 48, lost: 9 },
    { month: "Aug", added: 52, lost: 12 },
    { month: "Sep", added: 61, lost: 8 },
    { month: "Oct", added: 57, lost: 14 },
    { month: "Nov", added: 66, lost: 10 },
  ],
  [
    { name: "month", type: "string" },
    { name: "added", type: "number" },
    { name: "lost", type: "number" },
  ]
);

export const BarCharts = () => (
  <div className="demo-chart-grid">
    <ChartPanel title="series: grouped by region">
      <BarChart data={bookings} x="quarter" y={["bookings"]} series="region" />
    </ChartPanel>
    <ChartPanel title="stacked">
      <BarChart
        data={bookings}
        x="quarter"
        y={["bookings"]}
        series="region"
        stacked
      />
    </ChartPanel>
    <ChartPanel title="Two y columns">
      <BarChart
        data={customers}
        x="month"
        y={["added", "lost"]}
        ariaLabel="Customers added and lost by month"
      />
    </ChartPanel>
  </div>
);
