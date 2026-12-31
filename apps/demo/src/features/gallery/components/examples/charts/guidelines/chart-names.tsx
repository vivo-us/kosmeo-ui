import { ChartPanel, PieChart, toChartData } from "@kosmeo-ui/charts";
import { Do, DoDont, Dont } from "../../../do-dont";

const carriers = toChartData(
  [
    { carrier: "UPS", parcels: 412 },
    { carrier: "FedEx", parcels: 268 },
    { carrier: "USPS", parcels: 155 },
  ],
  [
    { name: "carrier", type: "string" },
    { name: "parcels", type: "number" },
  ]
);

export const ChartNames = () => (
  <DoDont why="A chart is a canvas, which a screen reader can't read. The two below look the same, but only one of them can be heard.">
    <Do caption="Pass ariaLabel: this one is announced as an image, “Parcels by carrier: UPS ships about half”.">
      <div className="demo-chart-frame">
        <ChartPanel title="Parcels">
          <PieChart
            data={carriers}
            label="carrier"
            value="parcels"
            ariaLabel="Parcels by carrier: UPS ships about half"
          />
        </ChartPanel>
      </div>
    </Do>
    <Dont caption="Leave it out: a screen reader finds nothing under the title.">
      <div className="demo-chart-frame">
        <ChartPanel title="Parcels">
          <PieChart data={carriers} label="carrier" value="parcels" />
        </ChartPanel>
      </div>
    </Dont>
  </DoDont>
);
