import { ChartPanel, LineChart, toChartData } from "@kosmeo-ui/charts";

const WEEKS = [
  "2026-10-05",
  "2026-10-12",
  "2026-10-19",
  "2026-10-26",
  "2026-11-02",
  "2026-11-09",
  "2026-11-16",
  "2026-11-23",
];
const CHANNELS = ["Search", "Email", "Social"];

// One row per week and channel, as an API might return them.
const traffic = toChartData(
  WEEKS.flatMap((week, w) =>
    CHANNELS.map((channel, c) => ({
      week,
      channel,
      visits: Math.round(3_600 / (c + 1) + 180 * w + 240 * Math.sin(w + c)),
      signups: Math.round(90 / (c + 1) + 3 * w * w),
    }))
  ),
  [
    { name: "week", type: "date" },
    { name: "channel", type: "string" },
    { name: "visits", type: "number" },
    { name: "signups", type: "number" },
  ]
);

const search = {
  ...traffic,
  rows: traffic.rows.filter((row) => row[1] === "Search"),
};

export const LineCharts = () => (
  <div className="demo-chart-grid">
    <ChartPanel title="One y column">
      <LineChart
        data={search}
        x="week"
        y={["visits"]}
        ariaLabel="Search visits by week"
      />
    </ChartPanel>
    <ChartPanel title="series: a line per channel">
      <LineChart data={traffic} x="week" y={["visits"]} series="channel" />
    </ChartPanel>
    <ChartPanel title="rightAxis: signups on a scale of their own">
      <LineChart
        data={search}
        x="week"
        y={["visits", "signups"]}
        rightAxis={["signups"]}
      />
    </ChartPanel>
  </div>
);
