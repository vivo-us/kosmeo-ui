import { BarChart, ChartPanel, toChartData } from "@kosmeo-ui/charts";
import { Do, DoDont, Dont } from "../../../do-dont";

const revenue = toChartData(
  [
    { month: "Aug", rev_net: 48_200 },
    { month: "Sep", rev_net: 51_900 },
    { month: "Oct", rev_net: 55_800 },
    { month: "Nov", rev_net: 63_400 },
  ],
  [
    { name: "month", type: "string" },
    { name: "rev_net", type: "number" },
  ]
);

const chart = (
  <BarChart
    data={revenue}
    x="month"
    y={["rev_net"]}
    ariaLabel="Net revenue by month in US dollars"
  />
);

export const TitlesAndUnits = () => (
  <DoDont why="The axis shows 60K, but not 60K of what. The title is the only place that can say.">
    <Do caption="Say what is measured in plain words, with its unit.">
      <div className="demo-chart-frame">
        <ChartPanel title="Net revenue by month (USD)">{chart}</ChartPanel>
      </div>
    </Do>
    <Dont caption="Use the column's name.">
      <div className="demo-chart-frame">
        <ChartPanel title="rev_net">{chart}</ChartPanel>
      </div>
    </Dont>
  </DoDont>
);
