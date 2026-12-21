import type { BarChartProps, ChartSpec, PieChartProps } from "../index.js";
import { describe, expectTypeOf, it } from "vitest";
import { formatAxisNumber } from "../index.js";

describe("chart props", () => {
  it("names a pie's columns with label and value, and its screen-reader name ariaLabel", () => {
    expectTypeOf<PieChartProps["label"]>().toEqualTypeOf<string>();
    expectTypeOf<PieChartProps["ariaLabel"]>().toEqualTypeOf<
      string | undefined
    >();
  });

  it("takes no type on a chart kind's props", () => {
    expectTypeOf<BarChartProps>().not.toHaveProperty("type");
  });

  it("narrows a spec by its type", () => {
    expectTypeOf<Extract<ChartSpec, { type: "bar" }>>().toHaveProperty(
      "horizontal"
    );
    expectTypeOf<Extract<ChartSpec, { type: "line" }>>().not.toHaveProperty(
      "stacked"
    );
  });
});

describe("formatAxisNumber", () => {
  it("takes the axis's scale, optional, after the decimals", () => {
    expectTypeOf(formatAxisNumber).parameters.toEqualTypeOf<
      [value: number, decimals?: number, scale?: number]
    >();
  });
});
