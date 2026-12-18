import { Row, TabButton } from "@kosmeo-ui/react";
import { useState } from "react";
import {
  Chart,
  ChartPanel,
  type ChartData,
  type ChartSpec,
} from "@kosmeo-ui/charts";

const finances: ChartData = {
  columns: [
    { name: "month", type: "string" },
    { name: "revenue", type: "number" },
    { name: "costs", type: "number" },
  ],
  rows: [
    ["Jul", 48_000, 31_000],
    ["Aug", 52_500, 33_400],
    ["Sep", 57_200, 34_100],
    ["Oct", 55_800, 36_900],
    ["Nov", 63_400, 38_200],
  ],
};

// A spec is plain data, so a dashboard can store one per panel and draw it with Chart.
const SPECS: Record<string, ChartSpec> = {
  line: { type: "line", x: "month", y: ["revenue", "costs"] },
  area: { type: "area", x: "month", y: ["revenue", "costs"] },
  bar: { type: "bar", x: "month", y: ["revenue", "costs"] },
  "horizontal bar": {
    type: "bar",
    x: "month",
    y: ["revenue", "costs"],
    horizontal: true,
  },
  pie: { type: "pie", label: "month", value: "revenue", donut: true },
};

export const ChartSpecExample = () => {
  const [kind, setKind] = useState("line");
  const spec = SPECS[kind];

  return (
    <>
      <Row size="sm">
        {Object.keys(SPECS).map((k) => (
          <TabButton key={k} active={kind === k} onClick={() => setKind(k)}>
            {k}
          </TabButton>
        ))}
      </Row>
      <div className="demo-chart-frame">
        <ChartPanel
          title="Revenue and costs"
          footer={<code>{JSON.stringify(spec)}</code>}
        >
          <Chart spec={spec} data={finances} />
        </ChartPanel>
      </div>
    </>
  );
};
