import { ChartPanel, LineChart, toChartData } from "@kosmeo-ui/charts";
import { Do, DoDont, Dont } from "../../../do-dont";

// Nothing was recorded from the 5th to the 14th.
const ORDERS: { day: string; orders: number | null }[] = [
  { day: "2026-11-01", orders: 120 },
  { day: "2026-11-02", orders: 132 },
  { day: "2026-11-03", orders: 128 },
  { day: "2026-11-04", orders: 141 },
  { day: "2026-11-15", orders: 236 },
  { day: "2026-11-16", orders: 244 },
];

const withGap = [...ORDERS, { day: "2026-11-05", orders: null }].sort((a, b) =>
  a.day.localeCompare(b.day)
);

const ordersBy = (type: string, rows = ORDERS) =>
  toChartData(rows, [
    { name: "day", type },
    { name: "orders", type: "number" },
  ]);

const typed = ordersBy("date", withGap);
const untyped = ordersBy("string");

export const DateColumns = () => (
  <DoDont why="A column's type picks its axis. Dates typed as strings are drawn as evenly spaced labels, so ten days with no data look like a jump overnight.">
    <Do caption="Type a day as date, so each point sits at its own time, and give missing days a row with null, so the line breaks.">
      <div className="demo-chart-frame">
        <ChartPanel title="Orders by day">
          <LineChart
            data={typed}
            x="day"
            y={["orders"]}
            ariaLabel="Orders by day"
          />
        </ChartPanel>
      </div>
    </Do>
    <Dont caption="Type a date as string and leave the missing days out.">
      <div className="demo-chart-frame">
        <ChartPanel title="Orders by day">
          <LineChart
            data={untyped}
            x="day"
            y={["orders"]}
            ariaLabel="Orders by day, evenly spaced"
          />
        </ChartPanel>
      </div>
    </Dont>
  </DoDont>
);
