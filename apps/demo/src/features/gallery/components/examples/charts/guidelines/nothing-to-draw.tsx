import { ChartPanel, LineChart, type ChartData } from "@kosmeo-ui/charts";
import { Do, DoDont, Dont } from "../../../do-dont";

const noOrders: ChartData = {
  columns: [
    { name: "day", type: "date" },
    { name: "orders", type: "number" },
  ],
  rows: [],
};

export const NothingToDraw = () => (
  <DoDont why="Bare axes could mean no orders, a failed query or a filter that matches nothing. Only the app knows which, so it has to say.">
    <Do caption="Pass message, with the reason and what to do about it.">
      <div className="demo-chart-frame">
        <ChartPanel
          title="Orders by day"
          message="Couldn't load the orders: the query timed out. Try a shorter date range."
        />
      </div>
    </Do>
    <Dont caption="Draw a chart with no rows.">
      <div className="demo-chart-frame">
        <ChartPanel title="Orders by day">
          <LineChart
            data={noOrders}
            x="day"
            y={["orders"]}
            ariaLabel="Orders by day, with no data"
          />
        </ChartPanel>
      </div>
    </Dont>
  </DoDont>
);
