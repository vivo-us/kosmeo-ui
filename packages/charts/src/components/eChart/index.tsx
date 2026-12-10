"use client";

import type { EChartsOption } from "echarts";
import { useEffect, useRef } from "react";
import { init } from "../../echarts.js";
import "./styles.css";

type Instance = ReturnType<typeof init>;

export interface EChartProps {
  /** The ECharts option, set whole (not merged) whenever it changes. */
  option: EChartsOption;
  /** Names the chart for screen readers, which can't read its canvas. */
  ariaLabel?: string;
  /** Classes on its box, to size it: it fills its parent's height, at least 240px. */
  className?: string;
}

/**
 * Any ECharts chart: one instance for the element's life, resized with its
 * box and disposed on unmount. Line, bar, pie and gauge charts are registered;
 * register any other with `use` from `echarts/core`. Theme colours come from
 * `useChartTheme`.
 */
const EChart = ({ option, ariaLabel, className }: EChartProps) => {
  const box = useRef<HTMLDivElement>(null);
  const instance = useRef<Instance | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const chart = init(el);
    instance.current = chart;
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      chart.dispose();
      instance.current = null;
    };
  }, []);

  useEffect(() => {
    instance.current?.setOption(option, { notMerge: true });
  }, [option]);

  return (
    <div
      ref={box}
      className={["k-chart", className].filter(Boolean).join(" ")}
      {...(ariaLabel && { role: "img", "aria-label": ariaLabel })}
    />
  );
};

export default EChart;
