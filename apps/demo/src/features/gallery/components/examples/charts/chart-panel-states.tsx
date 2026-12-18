import { ChartPanel, PieChart, toChartData } from "@kosmeo-ui/charts";
import { Switch } from "@kosmeo-ui/react";
import { useState } from "react";

const bySource = toChartData(
  [
    { source: "Referral", leads: 38 },
    { source: "Web", leads: 64 },
    { source: "Events", leads: 21 },
  ],
  [
    { name: "source", type: "string" },
    { name: "leads", type: "number" },
  ]
);

export const ChartPanelStates = () => {
  const [loading, setLoading] = useState(true);

  return (
    <>
      <Switch
        size="sm"
        label="loading"
        checked={loading}
        onChange={(e) => setLoading(e.target.checked)}
      />
      <div className="demo-chart-grid">
        <ChartPanel title="Reloading: the chart stays" loading={loading}>
          <PieChart data={bySource} label="source" value="leads" donut />
        </ChartPanel>
        <ChartPanel title="First load: nothing to show yet" loading={loading}>
          {!loading && (
            <PieChart data={bySource} label="source" value="leads" donut />
          )}
        </ChartPanel>
        <ChartPanel
          title="message"
          loading={loading}
          message="Couldn't load leads: the query timed out."
        />
      </div>
    </>
  );
};
