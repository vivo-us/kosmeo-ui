import { Do, DoDont, Dont } from "../../../do-dont";
import type { EChartsOption } from "echarts";
import { useMemo } from "react";
import {
  ChartPanel,
  EChart,
  UNREAD_THEME,
  useChartTheme,
} from "@kosmeo-ui/charts";

const toOption = (bar: string, text: string, line: string): EChartsOption => ({
  color: [bar],
  grid: { left: 40, right: 8, top: 16, bottom: 28 },
  xAxis: {
    type: "category",
    data: ["Jul", "Aug", "Sep", "Oct"],
    axisLabel: { color: text },
    axisLine: { lineStyle: { color: line } },
  },
  yAxis: {
    type: "value",
    axisLabel: { color: text },
    splitLine: { lineStyle: { color: line } },
  },
  series: [{ type: "bar", name: "Returns", data: [42, 38, 51, 47] }],
});

const FIXED = toOption("#17257d", "#333", "#ccc");

export const ThemeColours = () => {
  const theme = useChartTheme();

  // Nothing to draw with until the theme has been read, just after mount.
  const themed = useMemo(
    () =>
      theme === UNREAD_THEME
        ? null
        : toOption(theme.palette[0], theme.textSecondary, theme.border),
    [theme]
  );

  return (
    <DoDont why="Every other chart follows the theme by itself, but an EChart draws exactly the option it is given. Switch the sidebar between light and dark to see what fixed colours do.">
      <Do caption="Take an EChart's colours from useChartTheme.">
        <div className="demo-chart-frame">
          <ChartPanel title="Returns by month">
            {themed && <EChart option={themed} ariaLabel="Returns by month" />}
          </ChartPanel>
        </div>
      </Do>
      <Dont caption="Write colours into the option.">
        <div className="demo-chart-frame">
          <ChartPanel title="Returns by month">
            <EChart
              option={FIXED}
              ariaLabel="Returns by month, in fixed colours"
            />
          </ChartPanel>
        </div>
      </Dont>
    </DoDont>
  );
};
