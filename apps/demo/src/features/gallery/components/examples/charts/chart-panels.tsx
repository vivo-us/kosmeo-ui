import { BarChart, ChartPanel, toChartData } from "@kosmeo-ui/charts";
import { IconButton, Switch } from "@kosmeo-ui/react";
import { toast } from "react-toastify";
import { useState } from "react";
import {
  faDownload,
  faPen,
  faRotateRight,
} from "@fortawesome/free-solid-svg-icons";

const orders = toChartData(
  [
    { day: "2026-11-16", orders: 212 },
    { day: "2026-11-17", orders: 248 },
    { day: "2026-11-18", orders: 231 },
    { day: "2026-11-19", orders: 274 },
    { day: "2026-11-20", orders: 301 },
    { day: "2026-11-21", orders: 156 },
    { day: "2026-11-22", orders: 139 },
  ],
  [
    { name: "day", type: "date" },
    { name: "orders", type: "number" },
  ]
);

export const ChartPanels = () => {
  const [narrow, setNarrow] = useState(false);

  return (
    <>
      <Switch
        size="sm"
        label="Narrower than 480px, so the actions fold into a menu"
        checked={narrow}
        onChange={(e) => setNarrow(e.target.checked)}
      />
      <div className={`demo-chart-frame${narrow ? " demo-chart-narrow" : ""}`}>
        <ChartPanel
          title="Orders by day"
          status="Updated 10:42"
          footer="Refunded orders are left out."
          actions={
            <>
              <IconButton
                icon={faRotateRight}
                variant="light"
                size="sm"
                aria-label="Refresh"
                onClick={() => toast("Refresh")}
              />
              <IconButton
                icon={faDownload}
                variant="light"
                size="sm"
                aria-label="Download CSV"
                onClick={() => toast("Download CSV")}
              />
              <IconButton
                icon={faPen}
                variant="light"
                size="sm"
                aria-label="Edit"
                onClick={() => toast("Edit")}
              />
            </>
          }
        >
          <BarChart data={orders} x="day" y={["orders"]} />
        </ChartPanel>
      </div>
    </>
  );
};
