// @vitest-environment node
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { SVGRenderer } from "echarts/renderers";
import type { ChartTheme } from "../theme.js";
import type { ChartData } from "../data.js";
import { toOption } from "../options.js";
import { init } from "../echarts.js";
import { use } from "echarts/core";

// Node has no canvas: ECharts' server-side rendering draws SVG.
use(SVGRenderer);

const theme: ChartTheme = {
  palette: ["#5470c6", "#91cc75"],
  text: "#333",
  textSecondary: "#666",
  border: "#ccc",
  background: "#fff",
};
const data: ChartData = {
  columns: [
    { name: "month", type: "string" },
    { name: "revenue", type: "number" },
  ],
  rows: [
    ["jan", 10],
    ["feb", 20],
  ],
};

describe("echarts", () => {
  // One test: ECharts logs each notice once per process, so a second test
  // would pass whatever its option asked for.
  it("registers all that line, bar and pie charts' options need: ECharts logs nothing", () => {
    const log = vi.spyOn(console, "log");
    const warn = vi.spyOn(console, "warn");
    const chart = init(null, undefined, {
      renderer: "svg",
      ssr: true,
      width: 600,
      height: 400,
    });
    onTestFinished(() => chart.dispose());

    for (const type of ["line", "bar"] as const)
      chart.setOption(
        toOption({ type, x: "month", y: ["revenue"] }, data, theme),
        { notMerge: true }
      );

    chart.setOption(
      toOption(
        { type: "pie", label: "month", value: "revenue", showTotal: true },
        data,
        theme
      ),
      { notMerge: true }
    );

    expect(log).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
});
