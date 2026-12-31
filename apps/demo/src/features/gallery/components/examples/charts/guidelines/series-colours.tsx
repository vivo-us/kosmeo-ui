import { Do, DoDont, Dont } from "../../../do-dont";
import {
  BarChart,
  ChartPanel,
  LineChart,
  toChartData,
} from "@kosmeo-ui/charts";

const channels = toChartData(
  [
    { month: "Aug", web: 420, phone: 180 },
    { month: "Sep", web: 460, phone: 170 },
    { month: "Oct", web: 510, phone: 190 },
    { month: "Nov", web: 640, phone: 210 },
  ],
  [
    { name: "month", type: "string" },
    { name: "web", type: "number" },
    { name: "phone", type: "number" },
  ]
);

const Dashboard = ({ second }: { second: string[] }) => (
  <>
    <div className="demo-chart-frame">
      <ChartPanel title="Orders by month">
        <LineChart
          data={channels}
          x="month"
          y={["web", "phone"]}
          ariaLabel="Orders by month, web and phone"
        />
      </ChartPanel>
    </div>
    <div className="demo-chart-frame">
      <ChartPanel title="All orders by month">
        <BarChart
          data={channels}
          x="month"
          y={second}
          stacked
          ariaLabel="Web and phone orders, stacked by month"
        />
      </ChartPanel>
    </div>
  </>
);

export const SeriesColours = () => (
  <DoDont why="People learn a colour from the first chart and carry it to the next. Colours are given out in order, so the order of y decides them.">
    <Do caption="List the series in the same order in every chart.">
      <Dashboard second={["web", "phone"]} />
    </Do>
    <Dont caption="Change the order, which swaps the colours.">
      <Dashboard second={["phone", "web"]} />
    </Dont>
  </DoDont>
);
