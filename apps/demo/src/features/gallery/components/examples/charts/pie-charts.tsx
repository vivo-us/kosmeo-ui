import { ChartPanel, PieChart, toChartData } from "@kosmeo-ui/charts";

const byPlan = toChartData(
  [
    { plan: "Starter", customers: 52 },
    { plan: "Team", customers: 31 },
    { plan: "Business", customers: 14 },
    { plan: "Enterprise", customers: 5 },
  ],
  [
    { name: "plan", type: "string" },
    { name: "customers", type: "number" },
  ]
);

export const PieCharts = () => (
  <div className="demo-chart-grid">
    <ChartPanel title="A slice per row">
      <PieChart
        data={byPlan}
        label="plan"
        value="customers"
        ariaLabel="Customers by plan"
      />
    </ChartPanel>
    <ChartPanel title="donut">
      <PieChart data={byPlan} label="plan" value="customers" donut />
    </ChartPanel>
    <ChartPanel title="legend={false}">
      <PieChart
        data={byPlan}
        label="plan"
        value="customers"
        donut
        legend={false}
      />
    </ChartPanel>
  </div>
);
