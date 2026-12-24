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
    <ChartPanel title="showValues">
      <PieChart data={byPlan} label="plan" value="customers" donut showValues />
    </ChartPanel>
    <ChartPanel title='showValues="percent"'>
      <PieChart
        data={byPlan}
        label="plan"
        value="customers"
        donut
        showValues="percent"
      />
    </ChartPanel>
    <ChartPanel title="showTotal">
      <PieChart data={byPlan} label="plan" value="customers" showTotal />
    </ChartPanel>
    <ChartPanel title="donut showValues showTotal">
      <PieChart
        data={byPlan}
        label="plan"
        value="customers"
        donut
        showValues
        showTotal
      />
    </ChartPanel>
    <ChartPanel title='totalPosition="top"'>
      <PieChart
        data={byPlan}
        label="plan"
        value="customers"
        donut
        showValues
        showTotal
        totalPosition="top"
      />
    </ChartPanel>
    <ChartPanel title='totalPosition="bottom"'>
      <PieChart
        data={byPlan}
        label="plan"
        value="customers"
        donut
        showValues
        showTotal
        totalPosition="bottom"
      />
    </ChartPanel>
    <ChartPanel title='totalLabel="Users"'>
      <PieChart
        data={byPlan}
        label="plan"
        value="customers"
        donut
        showTotal
        totalLabel="Users"
      />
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
