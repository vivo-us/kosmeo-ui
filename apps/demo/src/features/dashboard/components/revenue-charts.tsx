import { IconButton, SectionHeader } from "@kosmeo-ui/react";
import { useState } from "react";
import {
  faDownload,
  faPen,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";
import {
  AreaChart,
  BarChart,
  ChartPanel,
  Gauge,
  LineChart,
  PieChart,
  toChartData,
} from "@kosmeo-ui/charts";

const MONTHS = ["2026-01-01", "2026-02-01", "2026-03-01", "2026-04-01"];
const PLANS = ["Starter", "Team", "Business", "Enterprise"];

// Monthly revenue per plan, as a REST API might return it.
const revenue = toChartData(
  MONTHS.flatMap((month, m) =>
    PLANS.map((plan, p) => ({
      month,
      plan,
      mrr: 4_000 * (p + 1) + 900 * m * (p + 1),
      seats: 40 * (p + 1) + 15 * m,
    }))
  ),
  [
    { name: "month", type: "date" },
    { name: "plan", type: "string" },
    { name: "mrr", type: "number" },
    { name: "seats", type: "number" },
  ]
);

const byPlan = toChartData(
  PLANS.map((plan, p) => ({ plan, customers: [52, 31, 14, 5][p] })),
  [
    { name: "plan", type: "string" },
    { name: "customers", type: "number" },
  ]
);

const quota = {
  columns: [
    { name: "booked", type: "number" },
    { name: "pace", type: "number" },
    { name: "target", type: "number" },
  ],
  rows: [[184_000, 200_000, 250_000]],
};

export const RevenueCharts = () => {
  const [loading, setLoading] = useState(false);
  const refresh = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 800);
  };

  return (
    <>
      <SectionHeader title="Revenue" as="h2" />
      <div className="demo-chart-grid">
        <ChartPanel
          title="MRR by plan"
          status="Updated 10:42"
          loading={loading}
          // Folded behind "More actions" when the panel is narrower than 480px.
          actions={
            <>
              <IconButton
                icon={faRotateRight}
                variant="light"
                size="sm"
                aria-label="Refresh"
                onClick={refresh}
              />
              <IconButton
                icon={faDownload}
                variant="light"
                size="sm"
                aria-label="Download CSV"
              />
              <IconButton
                icon={faPen}
                variant="light"
                size="sm"
                aria-label="Edit"
              />
            </>
          }
        >
          <AreaChart
            data={revenue}
            x="month"
            y={["mrr"]}
            series="plan"
            stacked
            ariaLabel="MRR by plan, stacked by month"
          />
        </ChartPanel>
        <ChartPanel title="Customers by plan">
          <PieChart
            data={byPlan}
            label="plan"
            value="customers"
            donut
            showValues
            showTotal
          />
        </ChartPanel>
        <ChartPanel title="Seats by plan" footer="Paid seats at month end.">
          <BarChart data={revenue} x="month" y={["seats"]} series="plan" />
        </ChartPanel>
        <ChartPanel title="Quarterly bookings">
          <Gauge
            data={quota}
            value="booked"
            target="pace"
            max="target"
            unit="USD"
            decimals={0}
          />
        </ChartPanel>
        {/* Across the whole grid, so its actions stay inline; MRR by plan above folds them. */}
        <ChartPanel
          title="Starter MRR and seats"
          status="Updated 10:42"
          className="demo-chart-wide"
          actions={
            <>
              <IconButton
                icon={faRotateRight}
                variant="light"
                size="sm"
                aria-label="Refresh"
              />
              <IconButton
                icon={faDownload}
                variant="light"
                size="sm"
                aria-label="Download CSV"
              />
              <IconButton
                icon={faPen}
                variant="light"
                size="sm"
                aria-label="Edit"
              />
            </>
          }
        >
          <LineChart
            data={{
              ...revenue,
              rows: revenue.rows.filter((row) => row[1] === "Starter"),
            }}
            x="month"
            y={["mrr", "seats"]}
            rightAxis={["seats"]}
          />
        </ChartPanel>
        <ChartPanel
          title="Churn"
          message="No churn data yet: it is reported after the first full month."
        />
      </div>
    </>
  );
};
