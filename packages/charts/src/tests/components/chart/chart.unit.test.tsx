import { beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import Chart from "../../../components/chart/index.js";
import { renderToString } from "react-dom/server";
import type { ChartData } from "../../../data.js";
import { hydrateRoot } from "react-dom/client";
import {
  BarChart,
  Gauge,
  LineChart,
  PieChart,
} from "../../../components/chart/kinds.js";
import {
  instance,
  init,
  lastOption,
  stubResizeObserver,
} from "../../support/echartsMock.js";

vi.mock(
  "echarts/core",
  async () => (await import("../../support/echartsMock.js")).core
);
vi.mock(
  "echarts/charts",
  async () => (await import("../../support/echartsMock.js")).charts
);
vi.mock(
  "echarts/components",
  async () => (await import("../../support/echartsMock.js")).components
);
vi.mock(
  "echarts/renderers",
  async () => (await import("../../support/echartsMock.js")).renderers
);

const data: ChartData = {
  columns: [
    { name: "month", type: "string" },
    { name: "revenue", type: "number" },
  ],
  rows: [
    ["jan", 1],
    ["feb", 2],
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
  stubResizeObserver();
});

describe("Chart", () => {
  it("draws its spec over its data", () => {
    render(
      <Chart spec={{ type: "line", x: "month", y: ["revenue"] }} data={data} />
    );

    expect(lastOption().series[0].type).toBe("line");
  });

  it("does not redraw for an equal spec written anew", () => {
    const { rerender } = render(
      <Chart spec={{ type: "line", x: "month", y: ["revenue"] }} data={data} />
    );
    rerender(
      <Chart spec={{ type: "line", x: "month", y: ["revenue"] }} data={data} />
    );

    expect(instance.setOption).toHaveBeenCalledTimes(1);
  });

  it("does not redraw for equal data built anew", () => {
    const { rerender } = render(
      <LineChart
        data={{ ...data, rows: [...data.rows] }}
        x="month"
        y={["revenue"]}
      />
    );
    rerender(
      <LineChart
        data={{ ...data, rows: [...data.rows] }}
        x="month"
        y={["revenue"]}
      />
    );

    expect(instance.setOption).toHaveBeenCalledTimes(1);
  });

  it("redraws for changed data", () => {
    const { rerender } = render(
      <LineChart data={data} x="month" y={["revenue"]} />
    );
    rerender(
      <LineChart
        data={{ ...data, rows: [["jan", 3]] }}
        x="month"
        y={["revenue"]}
      />
    );

    expect(instance.setOption).toHaveBeenCalledTimes(2);
  });

  it.each([-1, 1.5, 21])(
    "says so for decimals of %s, drawing nothing",
    (decimals) => {
      render(
        <BarChart data={data} x="month" y={["revenue"]} decimals={decimals} />
      );

      expect(screen.getByText(/"decimals"/)).toHaveClass("k-chart-note");
      expect(init).not.toHaveBeenCalled();
    }
  );

  it("redraws for a changed spec, on the same instance", () => {
    const { rerender } = render(
      <Chart spec={{ type: "line", x: "month", y: ["revenue"] }} data={data} />
    );
    rerender(
      <Chart
        spec={{ type: "line", x: "month", y: ["revenue"], decimals: 2 }}
        data={data}
      />
    );

    expect(init).toHaveBeenCalledTimes(1);
    expect(instance.setOption).toHaveBeenCalledTimes(2);
  });

  it("says so when the spec names a column the data lacks, drawing nothing", () => {
    render(
      <Chart spec={{ type: "line", x: "gone", y: ["revenue"] }} data={data} />
    );

    expect(screen.getByText(/"gone"/)).toHaveClass("k-chart-note");
    expect(init).not.toHaveBeenCalled();
  });

  it("shows No data for a gauge whose value is empty", () => {
    render(
      <Gauge
        value="revenue"
        max="revenue"
        data={{ ...data, rows: [["jan", null]] }}
      />
    );

    expect(screen.getByText(/^No data/)).toHaveClass("k-chart-note");
  });

  it.each([
    ["LineChart", <LineChart data={data} x="month" y={["revenue"]} />, "line"],
    ["BarChart", <BarChart data={data} x="month" y={["revenue"]} />, "bar"],
    ["PieChart", <PieChart data={data} label="month" value="revenue" />, "pie"],
    ["Gauge", <Gauge data={data} value="revenue" max="revenue" />, "gauge"],
  ])("draws a %s as its kind", (_, element, type) => {
    render(element);

    expect(lastOption().series[0].type).toBe(type);
  });
});

describe("Chart on the server", () => {
  const element = (
    <LineChart data={data} x="month" y={["revenue"]} ariaLabel="Revenue" />
  );

  it("renders its box without reading the page's styles", () => {
    const read = vi.spyOn(window, "getComputedStyle");

    const html = renderToString(element);

    expect(read).not.toHaveBeenCalled();
    expect(html).toContain('aria-label="Revenue"');
  });

  it("hydrates its server markup cleanly, then draws once", async () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(element);
    document.body.append(container);
    const consoleError = vi.spyOn(console, "error");
    const onRecoverableError = vi.fn();

    const root = await act(async () =>
      hydrateRoot(container, element, { onRecoverableError })
    );
    onTestFinished(() => {
      act(() => root.unmount());
      container.remove();
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    expect(instance.setOption).toHaveBeenCalledTimes(1);
  });
});

describe("Chart theme", () => {
  it("redraws in the new theme's colours when data-theme changes", async () => {
    // Stand-ins for the tokens @kosmeo-ui/react's stylesheet gives each theme.
    const root = document.documentElement;
    const set = (text: string, first: string) => {
      root.style.setProperty("--k-text-color", text);
      root.style.setProperty("--k-chart-color-1", first);
    };
    set("#1a1a1a", "#5470c6");
    render(<LineChart data={data} x="month" y={["revenue"]} />);
    const before = lastOption();

    await act(async () => {
      set("#e8e8e8", "#4992ff");
      root.setAttribute("data-theme", "dark");
      await Promise.resolve();
    });
    const after = lastOption();

    expect(before.textStyle.color).toBe("#1a1a1a");
    expect(before.series[0].color).toBe("#5470c6");
    expect(after.textStyle.color).toBe("#e8e8e8");
    expect(after.series[0].color).toBe("#4992ff");
    root.removeAttribute("data-theme");
    root.removeAttribute("style");
  });
});
