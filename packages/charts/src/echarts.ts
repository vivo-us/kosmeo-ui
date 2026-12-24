import { BarChart, GaugeChart, LineChart, PieChart } from "echarts/charts";
import { CanvasRenderer } from "echarts/renderers";
import { use } from "echarts/core";
import {
  DatasetComponent,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from "echarts/components";

// Only what the charts use is registered, so an app's bundle stays small. An
// app drawing more through <EChart> registers it with echarts/core's `use`:
// the registry is shared, as echarts is a peer. The canvas renderer needs no
// eval, so a strict CSP allows it.
use([
  LineChart,
  BarChart,
  PieChart,
  GaugeChart,
  GridComponent,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  DatasetComponent,
  CanvasRenderer,
]);

export { init } from "echarts/core";
