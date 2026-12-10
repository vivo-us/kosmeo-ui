"use client";

import type { ChartData } from "../../data.js";
import Chart from "./index.js";
import type {
  AreaSpec,
  BarSpec,
  GaugeSpec,
  LineSpec,
  PieSpec,
} from "../../options.js";

/** A chart kind's props: its spec without `type`, and the data it is drawn from. */
type KindProps<S> = Omit<S, "type"> & {
  data: ChartData;
  /** Names the chart for screen readers, which can't read its canvas. */
  ariaLabel?: string;
  /** Classes on its box, to size it: it fills its parent's height, at least 240px. */
  className?: string;
};

export type LineChartProps = KindProps<LineSpec>;
export type AreaChartProps = KindProps<AreaSpec>;
export type BarChartProps = KindProps<BarSpec>;
export type PieChartProps = KindProps<PieSpec>;
export type GaugeProps = KindProps<GaugeSpec>;

/** Lines of `y` against `x`, one per `y` column (and `series` value). */
export const LineChart = ({
  data,
  ariaLabel,
  className,
  ...spec
}: LineChartProps) => (
  <Chart
    spec={{ ...spec, type: "line" }}
    data={data}
    ariaLabel={ariaLabel}
    className={className}
  />
);

/** A line chart with the area below each line filled; `stacked` sums them. */
export const AreaChart = ({
  data,
  ariaLabel,
  className,
  ...spec
}: AreaChartProps) => (
  <Chart
    spec={{ ...spec, type: "area" }}
    data={data}
    ariaLabel={ariaLabel}
    className={className}
  />
);

/** Bars of `y` for each `x`, grouped or `stacked`, upright or `horizontal`. */
export const BarChart = ({
  data,
  ariaLabel,
  className,
  ...spec
}: BarChartProps) => (
  <Chart
    spec={{ ...spec, type: "bar" }}
    data={data}
    ariaLabel={ariaLabel}
    className={className}
  />
);

/** One slice per row, or a `donut`. */
export const PieChart = ({
  data,
  ariaLabel,
  className,
  ...spec
}: PieChartProps) => (
  <Chart
    spec={{ ...spec, type: "pie" }}
    data={data}
    ariaLabel={ariaLabel}
    className={className}
  />
);

/** The first row's `value` as an arc up to `max`, with an optional `target` mark. */
export const Gauge = ({ data, ariaLabel, className, ...spec }: GaugeProps) => (
  <Chart
    spec={{ ...spec, type: "gauge" }}
    data={data}
    ariaLabel={ariaLabel}
    className={className}
  />
);
