import { vi, type Mock } from "vitest";

/**
 * A stand-in ECharts, as jsdom has no canvas, and a ResizeObserver, which
 * jsdom lacks. A test file mocks the echarts modules with it:
 *
 *   vi.mock("echarts/core", async () => (await import("../../support/echartsMock.js")).core);
 */
export const instance: Record<"setOption" | "resize" | "dispose", Mock> = {
  setOption: vi.fn(),
  resize: vi.fn(),
  dispose: vi.fn(),
};
export const init: Mock<() => typeof instance> = vi.fn(() => instance);
export const core: { init: typeof init; use: Mock } = { init, use: vi.fn() };
export const charts = {
  LineChart: {},
  BarChart: {},
  PieChart: {},
  GaugeChart: {},
};
export const components = {
  GridComponent: {},
  TitleComponent: {},
  TooltipComponent: {},
  LegendComponent: {},
  DatasetComponent: {},
};
export const renderers = { CanvasRenderer: {} };

/** The last ResizeObserver's callback and disconnect, after `stubResizeObserver`. */
export const observed: { callback: null | (() => void); disconnect: Mock } = {
  callback: null,
  disconnect: vi.fn(),
};

export const stubResizeObserver = () =>
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        observed.callback = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {
        observed.disconnect();
      }
    }
  );

/** The option of the last setOption call. */
export const lastOption = () =>
  instance.setOption.mock.calls.at(-1)![0] as {
    color?: string[];
    textStyle: { color: string };
    series: { type: string; color?: string }[];
  };
