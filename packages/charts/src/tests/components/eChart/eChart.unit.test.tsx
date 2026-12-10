import { beforeEach, describe, expect, it, vi } from "vitest";
import EChart from "../../../components/eChart/index.js";
import { render, screen } from "@testing-library/react";
import {
  instance,
  init,
  observed,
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

const option = { series: [{ type: "line" as const, data: [1, 2] }] };

beforeEach(() => {
  vi.clearAllMocks();
  stubResizeObserver();
});

describe("EChart", () => {
  it("initialises on mount and sets the option without merging", () => {
    render(<EChart option={option} />);

    expect(init).toHaveBeenCalledTimes(1);
    expect(instance.setOption).toHaveBeenCalledWith(option, { notMerge: true });
  });

  it("sets a new option on the same instance", () => {
    const { rerender } = render(<EChart option={option} />);
    rerender(<EChart option={{ ...option }} />);

    expect(init).toHaveBeenCalledTimes(1);
    expect(instance.setOption).toHaveBeenCalledTimes(2);
  });

  it("resizes when its box does", () => {
    render(<EChart option={option} />);
    observed.callback?.();

    expect(instance.resize).toHaveBeenCalled();
  });

  it("disposes on unmount", () => {
    const { unmount } = render(<EChart option={option} />);
    unmount();

    expect(instance.dispose).toHaveBeenCalledTimes(1);
    expect(observed.disconnect).toHaveBeenCalled();
  });

  it("is an image named by its label, for screen readers", () => {
    render(<EChart option={option} ariaLabel="Revenue by month" />);

    expect(screen.getByRole("img", { name: "Revenue by month" })).toHaveClass(
      "k-chart"
    );
  });

  it("adds its className to its box", () => {
    render(<EChart option={option} ariaLabel="Revenue" className="tall" />);

    expect(screen.getByRole("img")).toHaveClass("k-chart tall", {
      exact: true,
    });
  });
});
