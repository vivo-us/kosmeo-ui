"use client";

import { toOption, type ChartSpec } from "../../options.js";
import { useChartTheme } from "../../theme.js";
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

/**
 * A line, area, bar, pie or gauge chart of `data`, in the theme's colours and
 * redrawn when the theme changes. A spec naming a column `data` lacks, or a
 * gauge with nothing to show, shows a note saying so instead.
 */
const Chart = ({ spec, data, ariaLabel, className }: ChartProps) => {
  const theme = useChartTheme();
  // A spec is plain data, often written inline: compared by value, so a
  // re-render with an equal one doesn't redraw the chart.
  const specKey = JSON.stringify(spec);
  const built = useMemo(() => {
    try {
      return { option: toOption(spec, data, theme), error: null };
    } catch (err) {
      return {
        option: null,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }, [specKey, data, theme]);

  if (built.option === null)
    return <p className="k-chart-note">{built.error}</p>;
  return (
    <EChart option={built.option} ariaLabel={ariaLabel} className={className} />
  );
};

export default Chart;
