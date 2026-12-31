import { BarChart, ChartPanel, toChartData } from "@kosmeo-ui/charts";
import { Do, DoDont, Dont } from "../../../do-dont";
import { Button } from "@kosmeo-ui/react";
import { useState } from "react";

const tickets = toChartData(
  [
    { team: "Billing", open: 34 },
    { team: "Shipping", open: 58 },
    { team: "Returns", open: 21 },
  ],
  [
    { name: "team", type: "string" },
    { name: "open", type: "number" },
  ]
);

const chart = (
  <BarChart
    data={tickets}
    x="team"
    y={["open"]}
    ariaLabel="Open tickets by team"
  />
);

export const Reloading = () => {
  const [loading, setLoading] = useState(false);

  const reload = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <DoDont
      why="Numbers a few seconds old are still worth reading. Taking them away on every refresh makes a dashboard flicker."
      controls={
        <Button
          size="sm"
          variant="secondary"
          onClick={reload}
          disabled={loading}
        >
          Reload both
        </Button>
      }
    >
      <Do caption="Set loading and keep the chart: the spinner moves to the header.">
        <div className="demo-chart-frame">
          <ChartPanel title="Open tickets" loading={loading}>
            {chart}
          </ChartPanel>
        </div>
      </Do>
      <Dont caption="Take the chart away until the new data arrives.">
        <div className="demo-chart-frame">
          <ChartPanel title="Open tickets" loading={loading}>
            {!loading && chart}
          </ChartPanel>
        </div>
      </Dont>
    </DoDont>
  );
};
