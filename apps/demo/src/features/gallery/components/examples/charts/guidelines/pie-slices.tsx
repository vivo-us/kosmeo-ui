import { BarChart, ChartPanel, PieChart, toChartData } from "@kosmeo-ui/charts";
import { Do, DoDont, Dont } from "../../../do-dont";

const returns = toChartData(
  [
    { reason: "Wrong size", returns: 48 },
    { reason: "Damaged", returns: 44 },
    { reason: "Late", returns: 41 },
    { reason: "Not as shown", returns: 37 },
    { reason: "Changed mind", returns: 35 },
    { reason: "Wrong item", returns: 31 },
    { reason: "Missing parts", returns: 28 },
    { reason: "Gift", returns: 24 },
  ],
  [
    { name: "reason", type: "string" },
    { name: "returns", type: "number" },
  ]
);

export const PieSlices = () => (
  <DoDont why="People judge length well and angles badly. Past five or six slices, which one is bigger is a guess.">
    <Do caption="Compare many with a horizontal BarChart. Keep a pie to five or six slices, with the rest as Other.">
      <div className="demo-chart-frame">
        <ChartPanel title="Returns by reason">
          <BarChart
            data={returns}
            x="reason"
            y={["returns"]}
            horizontal
            ariaLabel="Returns by reason, most first"
          />
        </ChartPanel>
      </div>
    </Do>
    <Dont caption="Fill a pie with slices of about the same size.">
      <div className="demo-chart-frame">
        <ChartPanel title="Returns by reason">
          <PieChart
            data={returns}
            label="reason"
            value="returns"
            ariaLabel="Returns by reason, as eight slices"
          />
        </ChartPanel>
      </div>
    </Dont>
  </DoDont>
);
