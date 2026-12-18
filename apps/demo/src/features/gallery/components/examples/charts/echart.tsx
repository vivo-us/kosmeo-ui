import { ScatterChart } from "echarts/charts";
import type { EChartsOption } from "echarts";
import { use } from "echarts/core";
import { useMemo } from "react";
import {
  ChartPanel,
  EChart,
  formatAxisNumber,
  formatNumber,
  UNREAD_THEME,
  useChartTheme,
} from "@kosmeo-ui/charts";

// The package registers line, bar, pie and gauge charts; anything else is
// registered once, with ECharts' own `use`.
use([ScatterChart]);

// [days to close, deal size] for won and lost deals.
const WON = [
  [12, 8_400],
  [18, 14_200],
  [21, 9_800],
  [27, 22_500],
  [33, 31_000],
  [41, 26_700],
  [46, 48_300],
  [58, 52_000],
];
const LOST = [
  [9, 4_100],
  [25, 18_900],
  [38, 12_400],
  [52, 61_500],
  [64, 35_200],
  [71, 72_800],
];

export const CustomEChart = () => {
  const theme = useChartTheme();

  // Drawn with the theme's colours, so nothing until they've been read.
  const option = useMemo<EChartsOption | null>(() => {
    if (theme === UNREAD_THEME) return null;
    const axis = {
      type: "value",
      axisLabel: { color: theme.textSecondary },
      axisLine: { lineStyle: { color: theme.border } },
      splitLine: { lineStyle: { color: theme.border } },
      nameTextStyle: { color: theme.textSecondary },
    } as const;
    return {
      color: theme.palette,
      // The legend at the top leaves the bottom to the x axis's name.
      grid: { left: 56, right: 16, top: 40, bottom: 48 },
      legend: { top: 0, textStyle: { color: theme.textSecondary } },
      tooltip: {
        backgroundColor: theme.background,
        borderColor: theme.border,
        textStyle: { color: theme.text },
        formatter: (p) => {
          const [days, amount] = (p as { value: number[] }).value;
          return `${formatNumber(amount)} USD in ${days} days`;
        },
      },
      xAxis: {
        ...axis,
        name: "Days to close",
        nameLocation: "middle",
        nameGap: 28,
      },
      yAxis: {
        ...axis,
        axisLabel: {
          ...axis.axisLabel,
          formatter: (v: number) => formatAxisNumber(v),
        },
      },
      series: [
        { type: "scatter", name: "Won", data: WON, symbolSize: 12 },
        { type: "scatter", name: "Lost", data: LOST, symbolSize: 12 },
      ],
    };
  }, [theme]);

  return (
    <div className="demo-chart-frame">
      <ChartPanel title="Deal size by days to close">
        {option && (
          <EChart option={option} ariaLabel="Deal size by days to close" />
        )}
      </ChartPanel>
    </div>
  );
};
