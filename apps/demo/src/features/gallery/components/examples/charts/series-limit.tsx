import {
  BarChart,
  ChartPanel,
  MAX_SERIES,
  PieChart,
  toChartData,
} from "@kosmeo-ui/charts";

const TEAMS = [
  "Platform",
  "Payments",
  "Search",
  "Mobile",
  "Growth",
  "Data",
  "Support",
  "Billing",
  "Identity",
  "Messaging",
  "Docs",
  "Design",
];

// Twelve teams: more than the theme has colours for.
const hours = toChartData(
  TEAMS.flatMap((team, t) =>
    ["Sep", "Oct", "Nov"].map((month, m) => ({
      team,
      month,
      hours: 40 + ((t * 37 + m * 11) % 90) + (TEAMS.length - t) * 12,
    }))
  ),
  [
    { name: "team", type: "string" },
    { name: "month", type: "string" },
    { name: "hours", type: "number" },
  ]
);

const november = {
  ...hours,
  rows: hours.rows.filter((row) => row[1] === "Nov"),
};

export const SeriesLimit = () => (
  <div className="demo-chart-grid">
    <ChartPanel
      title="12 slices"
      footer={`The ${MAX_SERIES - 1} largest keep their own; the rest are Other.`}
    >
      <PieChart data={november} label="team" value="hours" />
    </ChartPanel>
    <ChartPanel
      title="12 series"
      footer={`At most ${MAX_SERIES} series, one per theme colour.`}
    >
      <BarChart data={hours} x="month" y={["hours"]} series="team" stacked />
    </ChartPanel>
  </div>
);
