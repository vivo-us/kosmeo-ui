import { ChartPanel, Gauge } from "@kosmeo-ui/charts";
import { Button, Row } from "@kosmeo-ui/react";
import { useState } from "react";

export const Gauges = () => {
  const [booked, setBooked] = useState(184_000);

  return (
    <>
      <Row size="sm">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setBooked((b) => Math.max(0, b - 20_000))}
        >
          −20,000
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setBooked((b) => Math.min(250_000, b + 20_000))}
        >
          +20,000
        </Button>
      </Row>
      <div className="demo-chart-grid">
        <ChartPanel title="target and unit">
          <Gauge
            data={{
              columns: [
                { name: "booked", type: "number" },
                { name: "pace", type: "number" },
                { name: "quota", type: "number" },
              ],
              rows: [[booked, 200_000, 250_000]],
            }}
            value="booked"
            target="pace"
            max="quota"
            unit="USD"
            ariaLabel="Bookings against quota"
          />
        </ChartPanel>
        <ChartPanel title="min: a fixed number">
          <Gauge
            data={{
              columns: [
                { name: "nps", type: "number" },
                { name: "best", type: "number" },
              ],
              rows: [[42, 100]],
            }}
            value="nps"
            min={-100}
            max="best"
          />
        </ChartPanel>
        <ChartPanel title="decimals">
          <Gauge
            data={{
              columns: [
                { name: "used", type: "number" },
                { name: "capacity", type: "number" },
              ],
              rows: [[73.46, 100]],
            }}
            value="used"
            max="capacity"
            unit="%"
            decimals={1}
          />
        </ChartPanel>
      </div>
    </>
  );
};
