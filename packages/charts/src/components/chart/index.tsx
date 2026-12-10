"use client";

import { UNREAD_THEME, useChartTheme } from "../../theme.js";
import { toOption, type ChartSpec } from "../../options.js";
import type { ChartData } from "../../data.js";
import EChart from "../eChart/index.js";
import { useMemo } from "react";

export interface ChartProps {
  /** What to draw, naming the columns of `data`. */
  spec: ChartSpec;
  data: ChartData;
  /** Names the chart for screen readers, which can't read its canvas. */
  ariaLabel?: string;
  /** Classes on its box, to size it: it fills its parent's height, at least 240px. */
  className?: string;
}

const bigintAsString = (_: string, v: unknown) =>
  typeof v === "bigint" ? v.toString() : v;

/**
 * A line, area, bar, pie or gauge chart of `data`, in the theme's colours and
 * redrawn when the theme changes. A spec naming a column `data` lacks, or a
 * gauge with nothing to show, shows a note saying so instead.
 */
const Chart = ({ spec, data, ariaLabel, className }: ChartProps) => {
  const theme = useChartTheme();
  // The spec and data are plain data, often built inline: compared by value,
  // so a re-render with equal ones doesn't redraw the chart (and reset its
  // legend).
  const specKey = JSON.stringify(spec);
  const dataKey = useMemo(() => JSON.stringify(data, bigintAsString), [data]);
  const built = useMemo(() => {
    if (theme === UNREAD_THEME) return null;
    try {
      return { option: toOption(spec, data, theme), error: null };
    } catch (err) {
      return {
        option: null,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, [specKey, dataKey, theme]);

  // Before the theme is read, just after mount: the box the chart will fill,
  // so it isn't drawn first in no theme's colours.
  if (built === null)
    return (
      <div
        className={["k-chart", className].filter(Boolean).join(" ")}
        {...(ariaLabel && { role: "img", "aria-label": ariaLabel })}
      />
    );
  if (built.option === null)
    return <p className="k-chart-note">{built.error}</p>;
  return (
    <EChart option={built.option} ariaLabel={ariaLabel} className={className} />
  );
};

export default Chart;
