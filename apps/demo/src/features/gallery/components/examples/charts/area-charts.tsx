import { AreaChart, ChartPanel, toChartData } from "@kosmeo-ui/charts";

const MONTHS = [
  "2026-06-01",
  "2026-07-01",
  "2026-08-01",
  "2026-09-01",
  "2026-10-01",
  "2026-11-01",
];
const PLANS = ["Starter", "Team", "Business"];

const mrr = toChartData(
  MONTHS.flatMap((month, m) =>
    PLANS.map((plan, p) => ({
      month,
      plan,
      mrr: 6_000 * (p + 1) + 1_100 * m * (3 - p),
    }))
  ),
  [
    { name: "month", type: "date" },
    { name: "plan", type: "string" },
    { name: "mrr", type: "number" },
  ]
);

export const AreaCharts = () => (
  <div className="demo-chart-grid">
    <ChartPanel title="An area per plan">
      <AreaChart data={mrr} x="month" y={["mrr"]} series="plan" />
    </ChartPanel>
    <ChartPanel title="stacked: the plans' total">
      <AreaChart
        data={mrr}
        x="month"
        y={["mrr"]}
        series="plan"
        stacked
        ariaLabel="MRR by plan, stacked by month"
      />
    </ChartPanel>
  </div>
);
