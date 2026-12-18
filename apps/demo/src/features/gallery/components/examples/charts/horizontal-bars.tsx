import { BarChart, ChartPanel, toChartData } from "@kosmeo-ui/charts";

// Long labels read better down the side than squeezed along the bottom.
const products = toChartData(
  [
    { product: "Standing desk frame", online: 182_000, retail: 64_000 },
    { product: "Dual monitor arm", online: 141_000, retail: 52_000 },
    { product: "Under-desk treadmill", online: 96_000, retail: 71_000 },
    { product: "Ergonomic chair", online: 88_000, retail: 43_000 },
    { product: "Cable tray", online: 47_000, retail: 12_000 },
  ],
  [
    { name: "product", type: "string" },
    { name: "online", type: "number" },
    { name: "retail", type: "number" },
  ]
);

export const HorizontalBars = () => (
  <div className="demo-chart-grid">
    <ChartPanel title="horizontal: the first row at the top">
      <BarChart data={products} x="product" y={["online"]} horizontal />
    </ChartPanel>
    <ChartPanel title="horizontal and stacked">
      <BarChart
        data={products}
        x="product"
        y={["online", "retail"]}
        horizontal
        stacked
        ariaLabel="Revenue by product and channel"
      />
    </ChartPanel>
  </div>
);
