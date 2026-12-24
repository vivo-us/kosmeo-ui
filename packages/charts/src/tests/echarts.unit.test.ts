// @vitest-environment node
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { type PieSpec, toOption } from "../options.js";
import { SVGRenderer } from "echarts/renderers";
import type { ChartTheme } from "../theme.js";
import type { ChartData } from "../data.js";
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

  const drawPie = (rows: [string, number][], spec: Partial<PieSpec>) => {
    const chart = init(null, undefined, {
      renderer: "svg",
      ssr: true,
      width: 240,
      height: 240,
    });
    onTestFinished(() => chart.dispose());
    chart.setOption(
      toOption(
        { type: "pie", label: "month", value: "revenue", ...spec },
        { ...data, rows },
        theme
      )
    );
    return chart.renderToSVGString();
  };

  it("labels a slice too small for ECharts' percent as <1%, not 0%", () => {
    const svg = drawPie(
      [
        ["big", 1_000_000],
        ["tiny", 1],
      ],
      { showValues: "percent", legend: false }
    );

    expect(svg).toContain("(&lt;1%)");
  });

  it("cuts a long total label to one line in a donut's hole", () => {
    const svg = drawPie([["jan", 10]], {
      donut: true,
      showTotal: true,
      totalLabel: "Registered conference participants",
    });

    expect(svg).toMatch(/>Registered[^<]*\.\.\.</);
  });
});
