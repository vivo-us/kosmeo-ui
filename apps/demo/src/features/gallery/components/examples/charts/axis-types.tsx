import { ChartPanel, LineChart, type ChartData } from "@kosmeo-ui/charts";

// A `date` is a day: placed and labelled at its UTC midnight in every zone.
const daily: ChartData = {
  columns: [
    { name: "day", type: "date" },
    { name: "orders", type: "number" },
  ],
  rows: Array.from({ length: 14 }, (_, i) => [
    `2026-11-${String(i + 1).padStart(2, "0")}`,
    120 + 35 * Math.sin(i / 2) + 4 * i,
  ]),
};

// A `timestamp` is an instant, labelled in the viewer's time zone.
const hourly: ChartData = {
  columns: [
    { name: "at", type: "timestamp" },
    { name: "requests", type: "number" },
  ],
  rows: Array.from({ length: 24 }, (_, h) => [
    new Date(Date.UTC(2026, 10, 20, h)).toISOString(),
    Math.round(800 + 600 * Math.sin(((h - 6) / 24) * 2 * Math.PI)),
  ]),
};

// A `number` x is a value axis: points sit at their value, not evenly.
const latency: ChartData = {
  columns: [
    { name: "users", type: "number" },
    { name: "p95", type: "number" },
  ],
  rows: [
    [1, 42],
    [10, 45],
    [25, 51],
    [50, 63],
    [100, 88],
    [200, 140],
    [400, 260],
  ],
};

// Anything else is a category, listed in the order the rows first name it.
const weekdays: ChartData = {
  columns: [
    { name: "weekday", type: "string" },
    { name: "tickets", type: "number" },
  ],
  rows: [
    ["Mon", 84],
    ["Tue", 72],
    ["Wed", 69],
    ["Thu", 75],
    ["Fri", 61],
    ["Sat", 18],
    ["Sun", 12],
  ],
};

export const AxisTypes = () => (
  <div className="demo-chart-grid">
    <ChartPanel title="date">
      <LineChart data={daily} x="day" y={["orders"]} />
    </ChartPanel>
    <ChartPanel title="timestamp">
      <LineChart data={hourly} x="at" y={["requests"]} />
    </ChartPanel>
    <ChartPanel title="number">
      <LineChart data={latency} x="users" y={["p95"]} />
    </ChartPanel>
    <ChartPanel title="string">
      <LineChart data={weekdays} x="weekday" y={["tickets"]} />
    </ChartPanel>
  </div>
);
