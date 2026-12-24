import { formatAxisNumber, formatNumber } from "../format.js";
import type { ChartSpec, GaugeSpec } from "../options.js";
import { MAX_SERIES, toOption } from "../options.js";
import type { ChartTheme } from "../theme.js";
import { describe, expect, it } from "vitest";
import type { ChartData } from "../data.js";

// Stand-ins for the --k-chart-color-* tokens of each theme.
const LIGHT_PALETTE = Array.from({ length: 9 }, (_, i) => `#11111${i}`);
const DARK_PALETTE = Array.from({ length: 9 }, (_, i) => `#99999${i}`);

const theme: ChartTheme = {
  palette: LIGHT_PALETTE,
  text: "#000",
  textSecondary: "#555",
  border: "#ddd",
  background: "#fff",
};

const result = (columns: [string, string][], rows: unknown[][]): ChartData => ({
  columns: columns.map(([name, type]) => ({ name, type })),
  rows,
});

const fixed = (n: number, places: number) =>
  n.toLocaleString(undefined, {
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  });
const compact = (n: number) =>
  new Intl.NumberFormat(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

/** The parts of an ECharts option these tests read. */
interface Point {
  name?: string;
  value?: number;
  itemStyle: { color?: string };
}
interface Series {
  name?: string;
  yAxisIndex?: number;
  type?: string;
  stack?: string;
  color?: string;
  min?: number;
  max?: number;
  data: Point[];
  areaStyle?: object;
  radius?: unknown;
  center?: unknown;
  top?: number;
  bottom?: number;
  label?: {
    formatter?: (slice: {
      name: string;
      value: number;
      percent?: number;
    }) => string;
  };
  itemStyle?: object;
  progress: { show?: boolean };
  detail: { formatter: (value: number) => string };
}
interface Axis {
  type?: string;
  position?: string;
  data?: unknown[];
  inverse?: boolean;
  axisLabel: { formatter: (value: number) => string };
}
interface Option {
  series: Series[];
  xAxis: Axis;
  yAxis: Axis | Axis[];
  color?: string[];
  useUTC?: boolean;
  tooltip: { valueFormatter: (value: number) => string };
  legend: { show?: boolean; data?: string[] };
  title?: {
    text?: string;
    subtext?: string;
    top?: number | string;
    bottom?: number;
  };
}
interface GaugeSeries {
  id?: string;
  type?: string;
  z?: number;
  min?: number;
  max?: number;
  startAngle?: number;
  endAngle?: number;
  radius?: unknown;
  center?: unknown;
  data: Point[];
  pointer?: { show?: boolean };
  progress?: { show?: boolean; width?: number };
  axisLine?: { show?: boolean; lineStyle?: { width?: number } };
  axisLabel?: { formatter?: (value: number) => string };
  splitLine?: {
    show?: boolean;
    distance?: number;
    length?: number;
    lineStyle?: { width?: number };
  };
  detail?: {
    show?: boolean;
    offsetCenter?: [number | string, number | string];
    fontSize?: number;
    color?: string;
    fontWeight?: string;
    formatter?: (value: number) => string;
  };
}
interface MediaEntry {
  query?: Record<string, number>;
  option: { series?: { id?: string }[] };
}
const opt = (o: unknown) => o as Option & { yAxis: Axis };
const optTwoAxes = (o: unknown) => o as Option & { yAxis: Axis[] };
const gauges = (o: unknown) => (o as { series: GaugeSeries[] }).series;
const mediaOf = (o: unknown) => (o as { media?: MediaEntry[] }).media ?? [];
const byId = (o: unknown, id: string): GaugeSeries => {
  const series = gauges(o).find((s) => s.id === id);
  if (!series) throw new Error(`The option has no series with id "${id}".`);
  return series;
};

describe("toOption", () => {
  const sales = result(
    [
      ["month", "string"],
      ["region", "string"],
      ["revenue", "number"],
      ["cost", "number"],
    ],
    [
      ["jan", "eu", 10, 1],
      ["jan", "us", 20, 2],
      ["feb", "eu", 30, 3],
      ["feb", "us", 40, 4],
    ]
  );

  it("draws one series per y column", () => {
    const o = opt(
      toOption(
        { type: "line", x: "month", y: ["revenue", "cost"] },
        sales,
        theme
      )
    );
    expect(o.series.map((s) => s.name)).toEqual(["revenue", "cost"]);
    expect(o.series[0].type).toBe("line");
    expect(o.series[0].data).toEqual([
      ["jan", 10],
      ["jan", 20],
      ["feb", 30],
      ["feb", 40],
    ]);
    expect(o.xAxis.type).toBe("category");
    expect(o.color).toEqual(theme.palette);
  });

  it("splits rows into one series per distinct value of the series column", () => {
    const o = opt(
      toOption(
        {
          type: "line",
          x: "month",
          y: ["revenue"],
          series: "region",
        },
        sales,
        theme
      )
    );
    expect(o.series.map((s) => s.name)).toEqual(["eu", "us"]);
    expect(o.series[1].data).toEqual([
      ["jan", 20],
      ["feb", 40],
    ]);
  });

  it("names series 'series · column' when several y columns are split", () => {
    const o = opt(
      toOption(
        {
          type: "bar",
          x: "month",
          y: ["revenue", "cost"],
          series: "region",
        },
        sales,
        theme
      )
    );
    expect(o.series.map((s) => s.name)).toEqual([
      "eu · revenue",
      "eu · cost",
      "us · revenue",
      "us · cost",
    ]);
  });

  it("makes an area a line with an areaStyle", () => {
    const o = opt(
      toOption({ type: "area", x: "month", y: ["revenue"] }, sales, theme)
    );
    expect(o.series[0].type).toBe("line");
    expect(o.series[0].areaStyle).toBeDefined();
    expect(o.series[0].stack).toBeUndefined();
  });

  it("stacks every series under one stack id", () => {
    const o = opt(
      toOption(
        {
          type: "area",
          x: "month",
          y: ["revenue", "cost"],
          stacked: true,
        },
        sales,
        theme
      )
    );
    const ids = new Set(o.series.map((s) => s.stack));
    expect(ids.size).toBe(1);
    expect([...ids][0]).toBeTruthy();
  });

  it("stacks bars", () => {
    const o = opt(
      toOption(
        {
          type: "bar",
          x: "month",
          y: ["revenue", "cost"],
          stacked: true,
        },
        sales,
        theme
      )
    );
    expect(o.series[0].type).toBe("bar");
    expect(o.series[0].stack).toBe(o.series[1].stack);
    expect(o.series[0].stack).toBeTruthy();
  });

  it("swaps the axes of a horizontal bar chart", () => {
    const o = opt(
      toOption(
        {
          type: "bar",
          x: "month",
          y: ["revenue"],
          horizontal: true,
        },
        sales,
        theme
      )
    );
    expect(o.yAxis.type).toBe("category");
    expect(o.xAxis.type).toBe("value");
    expect(o.yAxis.data).toEqual(["jan", "feb"]);
    expect(o.series[0].data).toEqual([30, 70]);
    // The first row is at the top.
    expect(o.yAxis.inverse).toBe(true);
  });

  it("does not invert the category axis of a vertical bar chart", () => {
    const o = opt(
      toOption({ type: "bar", x: "month", y: ["revenue"] }, sales, theme)
    );
    expect(o.xAxis.inverse).toBeUndefined();
  });

  it("uses a time axis for a date or timestamp x", () => {
    for (const type of ["date", "timestamp"]) {
      const r = result(
        [
          ["day", type],
          ["n", "number"],
        ],
        [
          ["2026-01-01", 1],
          ["2026-01-02", 2],
        ]
      );
      const o = opt(toOption({ type: "line", x: "day", y: ["n"] }, r, theme));
      expect(o.xAxis.type).toBe("time");
      // A date is a day: labelled at its UTC midnight, whatever the viewer's zone.
      expect(o.useUTC).toBe(type === "date" ? true : undefined);
    }
  });

  it("uses a value axis for a number x", () => {
    const r = result(
      [
        ["n", "number"],
        ["m", "number"],
      ],
      [[1, 2]]
    );
    const o = opt(toOption({ type: "line", x: "n", y: ["m"] }, r, theme));
    expect(o.xAxis.type).toBe("value");
  });

  it("draws a line over a time x in order of x, whatever the rows' order", () => {
    const r = result(
      [
        ["day", "timestamp"],
        ["region", "string"],
        ["n", "number"],
      ],
      [
        ["2026-01-03T00:00:00Z", "eu", 3],
        ["2026-01-01T00:00:00Z", "eu", 1],
        ["2026-01-02T00:00:00Z", "us", 20],
        ["2026-01-02T00:00:00Z", "eu", 2],
        ["2026-01-01T00:00:00Z", "us", 10],
      ]
    );
    const o = opt(
      toOption({ type: "area", x: "day", y: ["n"], series: "region" }, r, theme)
    );
    expect(o.series[0].data).toEqual([
      [Date.parse("2026-01-01T00:00:00Z"), 1],
      [Date.parse("2026-01-02T00:00:00Z"), 2],
      [Date.parse("2026-01-03T00:00:00Z"), 3],
    ]);
    expect(o.series[1].data).toEqual([
      [Date.parse("2026-01-01T00:00:00Z"), 10],
      [Date.parse("2026-01-02T00:00:00Z"), 20],
    ]);
  });

  it("draws a line over a number x in numeric order", () => {
    const r = result(
      [
        ["n", "number"],
        ["m", "number"],
      ],
      [
        [10, 1],
        [2, 2],
        ["9", 3],
      ]
    );
    const o = opt(toOption({ type: "line", x: "n", y: ["m"] }, r, theme));
    expect(o.series[0].data).toEqual([
      [2, 2],
      ["9", 3],
      [10, 1],
    ]);
  });

  it("keeps a category x in the rows' order", () => {
    const r = result(
      [
        ["month", "string"],
        ["n", "number"],
      ],
      [
        ["mar", 3],
        ["jan", 1],
      ]
    );
    const o = opt(toOption({ type: "line", x: "month", y: ["n"] }, r, theme));
    expect(o.series[0].data).toEqual([
      ["mar", 3],
      ["jan", 1],
    ]);
  });

  it.each(["line", "area", "bar"] as const)(
    "lists a %s chart's category x in the rows' order, whatever series names it first",
    (type) => {
      const r = result(
        [
          ["month", "string"],
          ["region", "string"],
          ["n", "number"],
        ],
        [
          ["jan", "eu", 1],
          ["jan", "us", 2],
          ["feb", "us", 3],
          ["mar", "eu", 4],
          ["mar", "us", 5],
        ]
      );

      const o = opt(
        toOption({ type, x: "month", y: ["n"], series: "region" }, r, theme)
      );

      expect(o.xAxis.data).toEqual(["jan", "feb", "mar"]);
    }
  );

  it("draws each unstacked line over a category x in the axis's order", () => {
    const r = result(
      [
        ["month", "string"],
        ["region", "string"],
        ["n", "number"],
      ],
      [
        ["feb", "eu", 1],
        ["mar", "eu", 2],
        ["jan", "us", 3],
        ["feb", "us", 4],
        ["mar", "us", 5],
      ]
    );

    const o = opt(
      toOption(
        { type: "line", x: "month", y: ["n"], series: "region" },
        r,
        theme
      )
    );

    expect(o.xAxis.data).toEqual(["feb", "mar", "jan"]);
    expect(o.series[1].data).toEqual([
      ["feb", 4],
      ["mar", 5],
      ["jan", 3],
    ]);
  });

  it.each([
    ["line", { type: "line" }],
    ["stacked area", { type: "area", stacked: true }],
  ] as const)(
    "places a %s's date x at its UTC midnight, as a number",
    (_, spec) => {
      const r = result(
        [
          ["day", "date"],
          ["n", "number"],
        ],
        [
          ["2026-01-01", 1],
          ["2026-01-02", 2],
        ]
      );

      const o = opt(toOption({ ...spec, x: "day", y: ["n"] }, r, theme));

      expect(o.series[0].data).toEqual([
        [Date.UTC(2026, 0, 1), 1],
        [Date.UTC(2026, 0, 2), 2],
      ]);
    }
  );

  // vitest.config.ts runs the tests in America/Los_Angeles.
  it.each([
    ["date", "2026-05-17", "May 17, 2026"],
    ["timestamp", "2026-05-17T15:00:00Z", "May 17, 2026, 08:00"],
    ["timestamp", "2026-05-17T07:00:00Z", "May 17, 2026"],
  ])("labels a %s bar %s as %s", (type, at, label) => {
    const r = result(
      [
        ["at", type],
        ["n", "number"],
      ],
      [[at, 1]]
    );

    const o = opt(toOption({ type: "bar", x: "at", y: ["n"] }, r, theme));

    expect(o.xAxis.data).toEqual([label]);
  });

  it.each([-1, 1.5, 21, Number.NaN])(
    "throws for decimals of %s",
    (decimals) => {
      expect(() =>
        toOption(
          { type: "bar", x: "month", y: ["revenue"], decimals },
          sales,
          theme
        )
      ).toThrow('"decimals" must be a whole number from 0 to 20');
    }
  );

  it.each([0, 20])("takes decimals of %s", (decimals) => {
    expect(() =>
      toOption(
        { type: "bar", x: "month", y: ["revenue"], decimals },
        sales,
        theme
      )
    ).not.toThrow();
  });

  it("formats numbers in the tooltip and the axis with decimals", () => {
    const o = opt(
      toOption(
        {
          type: "line",
          x: "month",
          y: ["revenue"],
          decimals: 1,
        },
        sales,
        theme
      )
    );
    expect(o.yAxis.axisLabel.formatter(2)).toBe("2.0");
    expect(o.tooltip.valueFormatter(1234.5678)).toBe(
      (1234.5678).toLocaleString(undefined, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    );
  });

  it("formats non-integers in the tooltip with two decimals when none are set", () => {
    const o = opt(
      toOption({ type: "line", x: "month", y: ["revenue"] }, sales, theme)
    );
    expect(o.tooltip.valueFormatter(3452924.454)).toBe(
      (3452924.45).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
    expect(o.tooltip.valueFormatter(1200)).toBe((1200).toLocaleString());
    expect(o.yAxis.axisLabel.formatter(2.5)).toBe((2.5).toLocaleString());
  });

  describe("right axis", () => {
    it("draws the chosen values against a second axis on the right", () => {
      const o = optTwoAxes(
        toOption(
          {
            type: "line",
            x: "month",
            y: ["revenue", "cost"],
            rightAxis: ["cost"],
          },
          sales,
          theme
        )
      );
      expect(o.yAxis).toHaveLength(2);
      expect(o.yAxis[1].position).toBe("right");
      expect(o.series.map((s) => [s.name, s.yAxisIndex])).toEqual([
        ["revenue", 0],
        ["cost", 1],
      ]);
    });

    it("puts every series of a right-axis value on the right when split", () => {
      const o = optTwoAxes(
        toOption(
          {
            type: "bar",
            x: "month",
            y: ["revenue", "cost"],
            series: "region",
            rightAxis: ["cost"],
          },
          sales,
          theme
        )
      );
      expect(
        o.series.filter((s) => s.yAxisIndex === 1).map((s) => s.name)
      ).toEqual(["eu · cost", "us · cost"]);
    });

    it("stacks each axis apart", () => {
      const o = optTwoAxes(
        toOption(
          {
            type: "area",
            x: "month",
            y: ["revenue", "cost"],
            series: "region",
            stacked: true,
            rightAxis: ["cost"],
          },
          sales,
          theme
        )
      );
      const stackOf = (axis: number) =>
        new Set(
          o.series.filter((s) => s.yAxisIndex === axis).map((s) => s.stack)
        );
      expect(stackOf(0).size).toBe(1);
      expect(stackOf(1).size).toBe(1);
      expect([...stackOf(0)][0]).not.toBe([...stackOf(1)][0]);
    });

    it("stacks a horizontal chart's right-axis columns with the rest, on its one value axis", () => {
      const o = opt(
        toOption(
          {
            type: "bar",
            x: "month",
            y: ["revenue", "cost"],
            stacked: true,
            horizontal: true,
            rightAxis: ["cost"],
          },
          sales,
          theme
        )
      );

      expect(o.series.map((s) => s.stack)).toEqual(["total", "total"]);
    });

    it("has one axis, as before, without a right axis", () => {
      const o = opt(
        toOption(
          { type: "line", x: "month", y: ["revenue", "cost"] },
          sales,
          theme
        )
      );
      expect(Array.isArray(o.yAxis)).toBe(false);
      expect(o.series.every((s) => s.yAxisIndex === undefined)).toBe(true);
    });
  });

  describe("one number format per value axis", () => {
    type CartesianChart = Exclude<ChartSpec, { type: "pie" | "gauge" }>;
    const monthly = (columns: string[], rows: (string | number)[][]) =>
      result(
        [
          ["month", "string"],
          ...columns.map((c): [string, string] => [c, "number"]),
        ],
        rows
      );
    const inFull = (n: number) => n.toLocaleString();
    const revenue = (rows: (string | number)[][], decimals?: number) =>
      opt(
        toOption(
          { type: "line", x: "month", y: ["revenue"], decimals },
          monthly(["revenue"], rows),
          theme
        )
      ).yAxis.axisLabel.formatter;

    it("labels every tick compact, small ones too, on an axis whose data reaches 10,000", () => {
      const format = revenue([
        ["jan", 2_000],
        ["feb", 12_000],
      ]);

      expect(format(4_000)).toBe(compact(4_000));
    });

    it.each([8_000, 10_000])(
      "labels %d in full on an axis whose data stays under 10,000, as ECharts rounds the axis up past it",
      (tick) => {
        const format = revenue([
          ["jan", 2_000],
          ["feb", 9_000],
        ]);

        expect(format(tick)).toBe(inFull(tick));
      }
    );

    it("labels every tick compact on an axis whose data falls to -12,000", () => {
      const format = revenue([
        ["jan", -12_000],
        ["feb", 3_000],
      ]);

      expect(format(-4_000)).toBe(compact(-4_000));
    });

    it("labels an axis with no data in full, with its decimals", () => {
      const format = revenue([], 2);

      expect(format(0.2)).toBe(fixed(0.2, 2));
    });

    const underEach: (string | number)[][] = [
      ["jan", 6_000, 5_000],
      ["feb", 3_000, 2_000],
    ];

    it.each<[string, CartesianChart, (string | number)[][]]>([
      [
        "stacked bars, each under 10,000 but summing past it at one x",
        { type: "bar", x: "month", y: ["a", "b"], stacked: true },
        underEach,
      ],
      [
        "stacked areas, each under 10,000 but summing past it at one x",
        { type: "area", x: "month", y: ["a", "b"], stacked: true },
        underEach,
      ],
      [
        "stacked bars whose positives alone pass 10,000 at one x",
        { type: "bar", x: "month", y: ["a", "b", "c"], stacked: true },
        [
          ["jan", -4_000, 6_000, 5_000],
          ["feb", -1_000, 3_000, 2_000],
        ],
      ],
    ])("labels compact the axis of %s", (_, spec, rows) => {
      const format = opt(toOption(spec, monthly(spec.y, rows), theme)).yAxis
        .axisLabel.formatter;

      expect(format(4_000)).toBe(compact(4_000));
    });

    it.each<[string, CartesianChart, (string | number)[][]]>([
      [
        "the same bars unstacked",
        { type: "bar", x: "month", y: ["a", "b"] },
        underEach,
      ],
      [
        "the same areas unstacked",
        { type: "area", x: "month", y: ["a", "b"] },
        underEach,
      ],
      [
        "stacked bars whose positives and negatives each stay under 10,000",
        { type: "bar", x: "month", y: ["a", "b"], stacked: true },
        [
          ["jan", 6_000, -5_000],
          ["feb", 3_000, -2_000],
        ],
      ],
      [
        "stacked bars whose sum at each x stays under 10,000, though not across x",
        { type: "bar", x: "month", y: ["a", "b"], stacked: true },
        [
          ["jan", 6_000, 0],
          ["feb", 0, 5_000],
        ],
      ],
    ])("labels in full the axis of %s", (_, spec, rows) => {
      const format = opt(toOption(spec, monthly(spec.y, rows), theme)).yAxis
        .axisLabel.formatter;

      expect(format(4_000)).toBe(inFull(4_000));
    });

    it("formats each of two axes by its own data: a small left one in full, a large right one compact", () => {
      const [left, right] = optTwoAxes(
        toOption(
          {
            type: "line",
            x: "month",
            y: ["revenue", "visits"],
            rightAxis: ["visits"],
          },
          monthly(
            ["revenue", "visits"],
            [
              ["jan", 400, 20_000],
              ["feb", 900, 50_000],
            ]
          ),
          theme
        )
      ).yAxis;

      // 1,000: ECharts rounds the left axis up past 900.
      expect([
        left.axisLabel.formatter(1_000),
        right.axisLabel.formatter(5_000),
      ]).toEqual([inFull(1_000), compact(5_000)]);
    });

    it.each([
      ["compact when its data reaches 12,000", 12_000, 4_000, compact],
      ["in full when its data stays at 9,000", 9_000, 10_000, inFull],
    ])(
      "labels a horizontal bar chart's value axis, along x, %s",
      (_, top, tick, expected) => {
        const format = opt(
          toOption(
            { type: "bar", x: "month", y: ["revenue"], horizontal: true },
            monthly(
              ["revenue"],
              [
                ["jan", 2_000],
                ["feb", top],
              ]
            ),
            theme
          )
        ).xAxis.axisLabel.formatter;

        expect(format(tick)).toBe(expected(tick));
      }
    );
  });

  it("hides the legend for legend none and for one series", () => {
    const base = { type: "line", x: "month" } as const;
    expect(
      opt(toOption({ ...base, y: ["revenue", "cost"] }, sales, theme)).legend
        .show
    ).toBe(true);
    expect(
      opt(
        toOption(
          { ...base, y: ["revenue", "cost"], legend: false },
          sales,
          theme
        )
      ).legend.show
    ).toBe(false);
    expect(
      opt(toOption({ ...base, y: ["revenue"] }, sales, theme)).legend.show
    ).toBe(false);
  });

  it("draws a pie with one slice per row, and a donut with an inner radius", () => {
    const r = result(
      [
        ["region", "string"],
        ["revenue", "number"],
      ],
      [
        ["eu", 10],
        ["us", 20],
      ]
    );
    const pie = opt(
      toOption({ type: "pie", label: "region", value: "revenue" }, r, theme)
    );
    expect(pie.series[0].type).toBe("pie");
    expect(pie.series[0].data).toEqual([
      { name: "eu", value: 10, itemStyle: { color: LIGHT_PALETTE[0] } },
      { name: "us", value: 20, itemStyle: { color: LIGHT_PALETTE[1] } },
    ]);
    expect(pie.series[0].radius).toBe("60%");
    const donut = opt(
      toOption(
        {
          type: "pie",
          label: "region",
          value: "revenue",
          donut: true,
        },
        r,
        theme
      )
    );
    expect(donut.series[0].radius).toEqual(["38%", "60%"]);
  });

  describe("a pie's slice labels", () => {
    const labelOf = (spec: Partial<Extract<ChartSpec, { type: "pie" }>>) =>
      opt(
        toOption(
          { type: "pie", label: "plan", value: "customers", ...spec },
          result(
            [
              ["plan", "string"],
              ["customers", "number"],
            ],
            [["Starter", 1234]]
          ),
          theme
        )
      ).series[0].label;

    it.each([
      ["none for a whole number by default", undefined, 1234, 0],
      ["two for a fraction by default", undefined, 12.345, 2],
      ["as many as decimals says", 1, 1234, 1],
    ])(
      "show the value in parentheses after the name with showValues, its places %s",
      (_, decimals, value, places) => {
        const format = labelOf({ showValues: true, decimals })?.formatter;

        expect(format?.({ name: "Starter", value })).toBe(
          `Starter (${fixed(value, places)})`
        );
      }
    );

    it.each([undefined, false])(
      "are left as the name alone with showValues %s",
      (showValues) => {
        expect(labelOf({ showValues })).not.toHaveProperty("formatter");
      }
    );
  });

  it.each([
    [0, 0, "0%"],
    [1, 0, "<1%"],
    [1, 0.01, "<1%"],
    [1, 0.99, "<1%"],
    [1, 1, "1%"],
    [52, 50.98, "51%"],
    [52, 100, "100%"],
  ])(
    "labels a value of %d, %d percent of the pie, as %s",
    (value, percent, share) => {
      const pie = opt(
        toOption(
          {
            type: "pie",
            label: "plan",
            value: "customers",
            showValues: "percent",
            decimals: 2,
          },
          result(
            [
              ["plan", "string"],
              ["customers", "number"],
            ],
            [["Starter", 52]]
          ),
          theme
        )
      );

      expect(
        pie.series[0].label?.formatter?.({
          name: "Starter",
          value,
          percent,
        })
      ).toBe(`Starter (${share})`);
    }
  );

  describe("a pie's total", () => {
    const pieOf = (
      values: (number | null)[],
      spec: Partial<Extract<ChartSpec, { type: "pie" }>>
    ) =>
      opt(
        toOption(
          { type: "pie", label: "plan", value: "customers", ...spec },
          result(
            [
              ["plan", "string"],
              ["customers", "number"],
            ],
            values.map((v, i) => [`p${i}`, v])
          ),
          theme
        )
      );
    const titleOf = (...args: Parameters<typeof pieOf>) => pieOf(...args).title;

    it("gives a donut's hole a disc with the whole label and exact total, for its tooltip", () => {
      const donut = pieOf([12_345, 5], {
        showTotal: true,
        donut: true,
        totalLabel: "Registered conference participants",
      });

      expect(donut.series[1]).toMatchObject({
        radius: [0, "38%"],
        tooltip: { confine: true },
        data: [{ name: "Registered conference participants", value: 12_350 }],
      });
    });

    it("lists only the slices in the legend", () => {
      const donut = pieOf([1, 2], { showTotal: true, donut: true });

      expect(donut.legend.data).toEqual(["p0", "p1"]);
    });

    it.each([
      ["without a total", { donut: true }],
      ["with the total at the top", { showTotal: true, totalPosition: "top" }],
      ["on a full pie", { showTotal: true }],
    ] as const)("adds no disc %s", (_, spec) => {
      expect(pieOf([1, 2], spec).series).toHaveLength(1);
    });

    it.each([
      ["a top total", { totalPosition: "top" }, { top: 24 }],
      ["a bottom total and the legend", {}, { bottom: 48 }],
      ["a bottom total alone", { legend: false }, { bottom: 24 }],
    ] as const)("keeps the slices' labels clear of %s", (_, spec, inset) => {
      expect(
        pieOf([1, 2], { showTotal: true, ...spec }).series[0]
      ).toMatchObject({ ...inset, center: ["50%", "50%"] });
    });

    it.each([
      ["without a total", { totalPosition: "top" }],
      ["with the total in the hole", { showTotal: true, donut: true }],
    ] as const)("leaves the pie where it is %s", (_, spec) => {
      const pie = pieOf([1, 2], spec).series[0];

      expect([pie.center, pie.top, pie.bottom]).toEqual([
        ["50%", "45%"],
        undefined,
        undefined,
      ]);
    });

    it.each([
      [9_999.99, 4, fixed(9_999.99, 2)],
      [9_999.999, undefined, compact(10_000)],
      [9_999.6, 0, compact(10_000)],
      [-12_000, undefined, compact(-12_000)],
    ])(
      "shows %d with decimals %s as %s in a donut's hole",
      (value, decimals, text) => {
        expect(
          titleOf([value], { showTotal: true, donut: true, decimals })?.text
        ).toBe(text);
      }
    );

    it.each([
      ["full below 10,000", [9_000, 999], fixed(9_999, 0)],
      ["compact from 10,000", [9_000, 1_000], compact(10_000)],
    ])("sits in a donut's hole, %s", (_, values, text) => {
      expect(titleOf(values, { showTotal: true, donut: true })).toMatchObject({
        text,
        subtext: "Total",
      });
    });

    it.each([
      ["in full", [9_000, 1_000], undefined, fixed(10_000, 0)],
      ["with decimals places", [1, 2], 1, fixed(3, 1)],
      ["counting an empty value as 0", [5, null], undefined, "5"],
      [
        "counting slices folded into Other",
        Array.from({ length: 10 }, (_, i) => i + 1),
        undefined,
        "55",
      ],
    ])("sits by a pie, %s", (_, values, decimals, total) => {
      expect(titleOf(values, { showTotal: true, decimals })?.text).toBe(
        `Total: ${total}`
      );
    });

    it.each([
      ["a donut", true, undefined, { top: "45%", text: "3" }],
      ["a donut", true, "center", { top: "45%", text: "3" }],
      ["a donut", true, "top", { top: 0, text: "Total: 3" }],
      ["a donut", true, "bottom", { bottom: 24, text: "Total: 3" }],
      ["a pie", false, undefined, { bottom: 24, text: "Total: 3" }],
      ["a pie", false, "center", { bottom: 24, text: "Total: 3" }],
      ["a pie", false, "top", { top: 0, text: "Total: 3" }],
      ["a pie", false, "bottom", { bottom: 24, text: "Total: 3" }],
    ] as const)(
      "is placed on %s (donut %s) with totalPosition %s",
      (_, donut, totalPosition, placed) => {
        expect(
          titleOf([1, 2], { showTotal: true, donut, totalPosition })
        ).toMatchObject(placed);
      }
    );

    it.each([
      ["top", "Users", { text: "Users: 3" }],
      ["bottom", "Users", { text: "Users: 3" }],
      ["bottom", "", { text: "3" }],
      ["center", "Users", { text: "3", subtext: "Users" }],
      ["center", "", { text: "3", subtext: "" }],
    ] as const)(
      "at the %s takes the word %j in place of Total",
      (totalPosition, totalLabel, shown) => {
        expect(
          titleOf([1, 2], {
            showTotal: true,
            donut: true,
            totalPosition,
            totalLabel,
          })
        ).toMatchObject(shown);
      }
    );

    it("sits at the very bottom without a legend", () => {
      expect(titleOf([1, 2], { showTotal: true, legend: false })?.bottom).toBe(
        0
      );
    });

    it.each([undefined, false])("is absent with showTotal %s", (showTotal) => {
      expect(titleOf([1, 2], { showTotal, donut: true })).toBeUndefined();
    });
  });

  describe("colours", () => {
    const split = (n: number) =>
      result(
        [
          ["month", "string"],
          ["who", "string"],
          ["v", "number"],
        ],
        Array.from({ length: n }, (_, i) => ["jan", `s${i}`, i + 1])
      );
    const bars: ChartSpec = {
      type: "bar",
      x: "month",
      y: ["v"],
      series: "who",
    };

    it("gives series 1-9 the palette's colours in order, none twice", () => {
      const o = opt(toOption(bars, split(9), theme));
      const colours = o.series.map((s) => s.color);
      expect(colours).toEqual(LIGHT_PALETTE);
      expect(new Set(colours).size).toBe(9);
      expect(o.series.map((s) => s.name)).toEqual(
        Array.from({ length: 9 }, (_, i) => `s${i}`)
      );
    });

    it("takes the dark colours from a dark theme", () => {
      const o = opt(
        toOption(bars, split(9), { ...theme, palette: DARK_PALETTE })
      );
      expect(o.series.map((s) => s.color)).toEqual(DARK_PALETTE);
    });

    it("leaves the colours to ECharts where the theme's tokens are unset", () => {
      const o = opt(
        toOption(bars, split(2), { ...theme, palette: Array(9).fill("") })
      );
      expect(o.color).toBeUndefined();
      expect(o.series.map((s) => s.color)).toEqual([undefined, undefined]);
    });
  });

  it("keeps the eight largest of eleven series and sums the rest into a grey Other, per x", () => {
    // Totals: s0..s10 = 1..11 per month, two months; s0..s2 fold.
    const rows: unknown[][] = [];
    for (const month of ["jan", "feb"])
      for (let i = 0; i < 11; i++) rows.push([month, `s${i}`, i + 1]);
    // s0 has no feb row: Other is 2+3 in feb.
    rows.splice(11, 1);
    const r = result(
      [
        ["month", "string"],
        ["who", "string"],
        ["v", "number"],
      ],
      rows
    );
    const o = opt(
      toOption({ type: "line", x: "month", y: ["v"], series: "who" }, r, theme)
    );
    expect(MAX_SERIES).toBe(9);
    expect(o.series.map((s) => s.name)).toEqual([
      "s10",
      "s9",
      "s8",
      "s7",
      "s6",
      "s5",
      "s4",
      "s3",
      "Other",
    ]);
    expect(o.series.slice(0, 8).map((s) => s.color)).toEqual(
      LIGHT_PALETTE.slice(0, 8)
    );
    expect(o.series[8].color).toBe(theme.textSecondary);
    expect(o.series[8].data).toEqual([
      ["jan", 1 + 2 + 3],
      ["feb", 2 + 3],
    ]);
  });

  it("folds a pie of ten slices into the eight largest and Other", () => {
    const rows = Array.from({ length: 10 }, (_, i) => [`s${i}`, i + 1]);
    const r = result(
      [
        ["l", "string"],
        ["v", "number"],
      ],
      rows
    );
    const o = opt(toOption({ type: "pie", label: "l", value: "v" }, r, theme));
    const data = o.series[0].data;
    expect(data.map((d) => d.name)).toEqual([
      "s9",
      "s8",
      "s7",
      "s6",
      "s5",
      "s4",
      "s3",
      "s2",
      "Other",
    ]);
    expect(data[8]!.value).toBe(1 + 2);
    expect(data[8]!.itemStyle.color).toBe(theme.textSecondary);
    expect(data.slice(0, 8).map((d) => d.itemStyle.color)).toEqual(
      LIGHT_PALETTE.slice(0, 8)
    );
  });

  describe("stacking by x", () => {
    // Weeks out of order, and pickers with weeks missing.
    const picks = result(
      [
        ["week", "date"],
        ["picker", "string"],
        ["picks", "number"],
      ],
      [
        ["2026-05-18T00:00:00.000Z", "ann", 5],
        ["2026-05-04T00:00:00.000Z", "ann", 1],
        ["2026-05-11T00:00:00.000Z", "bob", 7],
        ["2026-05-18T00:00:00.000Z", "cy", 2],
        ["2026-05-04T00:00:00.000Z", "cy", 3],
      ]
    );

    it("gives every stacked bar series a value at every x, 0 when missing, in order of x", () => {
      const o = opt(
        toOption(
          {
            type: "bar",
            x: "week",
            y: ["picks"],
            series: "picker",
            stacked: true,
          },
          picks,
          theme
        )
      );
      expect(o.xAxis.type).toBe("category");
      expect(o.xAxis.data).toEqual([
        "May 4, 2026",
        "May 11, 2026",
        "May 18, 2026",
      ]);
      expect(o.series.map((s) => s.data)).toEqual([
        [1, 0, 5],
        [0, 7, 0],
        [3, 0, 2],
      ]);
      const totals = [0, 1, 2].map((i) =>
        o.series.reduce((sum: number, s) => sum + Number(s.data[i]), 0)
      );
      expect(totals).toEqual([4, 7, 7]);
      expect(o.series[0].itemStyle).toEqual({
        borderColor: theme.background,
        borderWidth: 1,
      });
    });

    it("aligns unstacked bars with a series split, without separators", () => {
      const o = opt(
        toOption(
          {
            type: "bar",
            x: "week",
            y: ["picks"],
            series: "picker",
          },
          picks,
          theme
        )
      );
      expect(o.series[1].data).toEqual([0, 7, 0]);
      expect(o.series[0].stack).toBeUndefined();
      expect(o.series[0].itemStyle).toBeUndefined();
    });

    it("gives every stacked area series a point at every x on a time axis", () => {
      const o = opt(
        toOption(
          {
            type: "area",
            x: "week",
            y: ["picks"],
            series: "picker",
            stacked: true,
          },
          picks,
          theme
        )
      );
      expect(o.xAxis.type).toBe("time");
      expect(o.series[1].data).toEqual([
        [Date.parse("2026-05-04T00:00:00.000Z"), 0],
        [Date.parse("2026-05-11T00:00:00.000Z"), 7],
        [Date.parse("2026-05-18T00:00:00.000Z"), 0],
      ]);
    });

    it("leaves gaps in unstacked lines", () => {
      const o = opt(
        toOption(
          {
            type: "line",
            x: "week",
            y: ["picks"],
            series: "picker",
          },
          picks,
          theme
        )
      );
      expect(o.xAxis.type).toBe("time");
      expect(o.series[1].data).toEqual([
        [Date.parse("2026-05-11T00:00:00.000Z"), 7],
      ]);
    });
  });

  it("draws bars over a date x on a category axis with dates as labels, in order", () => {
    const r = result(
      [
        ["day", "date"],
        ["n", "number"],
      ],
      [
        ["2026-06-01", 2],
        ["2026-05-17", 1],
      ]
    );
    const o = opt(toOption({ type: "bar", x: "day", y: ["n"] }, r, theme));
    expect(o.xAxis.type).toBe("category");
    expect(o.xAxis.data).toEqual(["May 17, 2026", "Jun 1, 2026"]);
    expect(o.series[0].data).toEqual([1, 2]);
  });

  it("throws for a column the data lacks", () => {
    expect(() =>
      toOption({ type: "line", x: "nope", y: ["revenue"] }, sales, theme)
    ).toThrow(/nope/);
  });
});

describe("formatNumber", () => {
  it("gives a non-integer two decimals when none are set, and a whole number none", () => {
    expect(formatNumber("3452924.454")).toBe(fixed(3452924.45, 2));
    expect(formatNumber(1.5)).toBe(fixed(1.5, 2));
    expect(formatNumber("42")).toBe((42).toLocaleString());
  });

  it("uses the decimals set, also 0", () => {
    expect(formatNumber(3.14159, 3)).toBe(fixed(3.14159, 3));
    expect(formatNumber(2.5, 0)).toBe(fixed(2.5, 0));
  });
});

describe("formatAxisNumber", () => {
  it("shortens values from 10,000 up, so the last label fits the chart", () => {
    expect(formatAxisNumber(5_000_000)).toBe(compact(5_000_000));
    expect(formatAxisNumber(250_000, 2)).toBe(compact(250_000));
    expect(formatAxisNumber(-12_500)).toBe(compact(-12_500));
  });

  it("keeps smaller values as they are, with their decimals", () => {
    expect(formatAxisNumber(9_999)).toBe((9_999).toLocaleString());
    expect(formatAxisNumber(2, 1)).toBe("2.0");
  });

  it.each([
    [4_000, 20_000, undefined],
    [4_000, 20_000, 2],
    [0, 20_000, 2],
    [5_000, 10_000, undefined],
    [-4_000, 20_000, undefined],
    [4_000, -20_000, undefined],
  ])(
    "formats %d compact on an axis that reaches %d, ignoring its decimals (%s)",
    (value, scale, decimals) => {
      expect(formatAxisNumber(value, decimals, scale)).toBe(compact(value));
    }
  );

  it.each([
    [8_000, 9_800, undefined, (8_000).toLocaleString()],
    [8_000, 9_800, 2, fixed(8_000, 2)],
    // ECharts rounds an axis up past its data: a tick beyond the scale.
    [10_000, 9_800, undefined, (10_000).toLocaleString()],
    [-8_000, -9_800, undefined, (-8_000).toLocaleString()],
  ])(
    "formats %d in full on an axis that reaches %d, with its decimals (%s)",
    (value, scale, decimals, text) => {
      expect(formatAxisNumber(value, decimals, scale)).toBe(text);
    }
  );
});

describe("toOption gauge", () => {
  const r = result(
    [
      ["spend", "number"],
      ["pace", "number"],
      ["budget", "number"],
    ],
    [[42, 50, 100]]
  );

  it("draws one gauge with the value, scale and a marker at the target", () => {
    const o = opt(
      toOption(
        {
          type: "gauge",
          value: "spend",
          target: "pace",
          max: "budget",
          unit: "USD",
        },
        r,
        theme
      )
    );
    expect(o.series[0].type).toBe("gauge");
    expect(o.series[0].max).toBe(100);
    expect(o.series[0].min).toBe(0);
    expect(o.series[0].data[0].value).toBe(42);
    expect(o.series[0].progress.show).toBe(true);
    const marker = byId(o, "target");
    expect(marker.type).toBe("gauge");
    expect(marker.max).toBe(100);
    expect(marker.data[0].value).toBe(50);
    expect(o.series[0].detail.formatter(42)).toContain("USD");
  });

  it("takes min from a number or a column, and has no marker without target", () => {
    const o = opt(
      toOption(
        { type: "gauge", value: "spend", max: "budget", min: 10 },
        r,
        theme
      )
    );
    expect(o.series).toHaveLength(1);
    expect(o.series[0].min).toBe(10);
    const c = opt(
      toOption(
        {
          type: "gauge",
          value: "spend",
          max: "budget",
          min: "pace",
        },
        r,
        theme
      )
    );
    expect(c.series[0].min).toBe(50);
  });

  it("throws for decimals out of range", () => {
    expect(() =>
      toOption(
        { type: "gauge", value: "spend", max: "budget", decimals: 101 },
        r,
        theme
      )
    ).toThrow('"decimals" must be a whole number from 0 to 20');
  });

  it("says so when the data has no rows", () => {
    expect(() =>
      toOption(
        { type: "gauge", value: "spend", max: "budget" },
        result(
          [
            ["spend", "number"],
            ["budget", "number"],
          ],
          []
        ),
        theme
      )
    ).toThrow(/no rows/);
  });

  const nulls = result(
    [
      ["spend", "number"],
      ["pace", "number"],
      ["budget", "number"],
    ],
    [[null, null, null]]
  );
  const withBudget = result(
    [
      ["spend", "number"],
      ["pace", "number"],
      ["budget", "number"],
    ],
    [[42, null, 100]]
  );

  it("says No data for a null value or a null max, never 0 of 100", () => {
    expect(() =>
      toOption({ type: "gauge", value: "spend", max: "budget" }, nulls, theme)
    ).toThrow(/^No data: the value is empty/);
    expect(() =>
      toOption(
        { type: "gauge", value: "budget", max: "pace" },
        withBudget,
        theme
      )
    ).toThrow(/^No data: the maximum is empty/);
  });

  it("drops only the marker for a null target", () => {
    const o = opt(
      toOption(
        {
          type: "gauge",
          value: "spend",
          max: "budget",
          target: "pace",
        },
        withBudget,
        theme
      )
    );
    expect(o.series).toHaveLength(1);
    expect(o.series[0].data[0].value).toBe(42);
  });

  const withTarget: GaugeSpec = {
    type: "gauge",
    value: "spend",
    max: "budget",
    target: "pace",
  };
  const withoutTarget: GaugeSpec = {
    type: "gauge",
    value: "spend",
    max: "budget",
  };
  const noBackground: ChartTheme = { ...theme, background: "" };

  // ECharts' gauge (_renderTicks in GaugeView.js) draws a split line from
  // r - d to r - length - d, where d = distance + the series' own axisLine
  // width, counted even when that line is hidden. In px past the arc's outer
  // edge (r): how far out the line's outer end reaches, and how far in its
  // inner end does.
  const tickEnds = ({ splitLine, axisLine }: GaugeSeries) => {
    const d =
      (splitLine?.distance ?? NaN) + (axisLine?.lineStyle?.width ?? NaN);
    return { outside: -d, inside: (splitLine?.length ?? NaN) + d };
  };
  const bandOf = (value: GaugeSeries) =>
    Math.max(
      value.axisLine?.lineStyle?.width ?? NaN,
      value.progress?.width ?? 0
    );

  const at = (v: unknown, path: string): unknown =>
    path
      .split(".")
      .reduce<unknown>(
        (x, key) =>
          typeof x === "object" && x !== null
            ? (x as Record<string, unknown>)[key]
            : undefined,
        v
      );

  // As ECharts' getMediaOption (model/OptionManager.js) picks media: every
  // entry whose query matches, in order, or when none does, the entry with no
  // query. ECharts merges each into the chart's current state, so "the last
  // applied entry that sets it, else the base option" is what shows only when
  // every entry sets the same properties, which a test below checks.
  const matches = (
    query: Record<string, number>,
    width: number,
    height: number
  ) =>
    Object.entries(query).every(([key, limit]) => {
      const [, bound, side] = /^(min|max)(Width|Height)$/.exec(key) ?? [];
      if (!bound) throw new Error(`effectiveAt reads no "${key}" query.`);
      const real = side === "Width" ? width : height;
      return bound === "min" ? real >= limit : real <= limit;
    });
  const effectiveAt = (
    o: unknown,
    width: number,
    height: number,
    id: string,
    path: string
  ): unknown => {
    const media = mediaOf(o);
    const matched = media.filter(
      (m) => m.query && matches(m.query, width, height)
    );
    const applied =
      matched.length > 0 ? matched : media.filter((m) => !m.query).slice(0, 1);
    const set = applied
      .map((m) =>
        at(
          m.option.series?.find((s) => s.id === id),
          path
        )
      )
      .filter((v) => v !== undefined);
    return set.length > 0
      ? set.at(-1)
      : at(
          gauges(o).find((s) => s.id === id),
          path
        );
  };

  const leafPaths = (v: unknown, prefix = ""): string[] =>
    typeof v === "object" && v !== null && !Array.isArray(v)
      ? Object.entries(v).flatMap(([key, x]) =>
          leafPaths(x, prefix ? `${prefix}.${key}` : key)
        )
      : [prefix];
  /** The property paths a media entry sets, its series keyed by id. */
  const pathsSet = ({ series = [], ...rest }: MediaEntry["option"]) =>
    leafPaths({
      ...rest,
      series: Object.fromEntries(series.map(({ id, ...s }) => [id, s])),
    }).sort();

  /** The query sizes media switches tier at, largest first. */
  const thresholds = (o: unknown) =>
    [...new Set(mediaOf(o).flatMap((m) => Object.values(m.query ?? {})))].sort(
      (a, b) => b - a
    );

  const tier = (read: (id: string, path: string) => unknown) => ({
    splitNumber: read("value", "splitNumber"),
    value: read("value", "detail.fontSize"),
    target: read("target", "detail.fontSize"),
    label: read("value", "axisLabel.fontSize"),
  });
  const tierAt = (o: unknown, width: number, height: number) =>
    tier((id, path) => effectiveAt(o, width, height, id, path));
  const FULL = { splitNumber: 5, value: 18, target: 11, label: 11 };

  type Size = (thresholds: number[]) => [number, number];
  const TIER_SIZES: [string, Size][] = [
    ["full", () => [344, 265]],
    ["compact", ([compact, tiny]) => [Math.round((compact + tiny) / 2), 1000]],
    ["tiny", () => [150, 600]],
  ];

  it.each([
    ["with a target", withTarget, theme, ["value", "target-halo", "target"]],
    [
      "with a target but no background colour, without the halo",
      withTarget,
      noBackground,
      ["value", "target"],
    ],
    ["without a target", withoutTarget, theme, ["value"]],
  ])("draws its series %s", (_, spec, chartTheme, ids) => {
    expect(gauges(toOption(spec, r, chartTheme)).map((s) => s.id)).toEqual(ids);
  });

  it.each([
    ["with a target", withTarget],
    ["without a target", withoutTarget],
  ])("shows no needle %s", (_, spec) => {
    const series = gauges(toOption(spec, r, theme));

    expect(series.map((s) => s.pointer?.show)).toEqual(series.map(() => false));
  });

  it.each(["target-halo", "target"])(
    "draws the %s series on the value's scale",
    (id) => {
      const o = toOption(withTarget, r, theme);

      expect(byId(o, id)).toMatchObject({
        min: byId(o, "value").min,
        max: byId(o, "value").max,
        radius: byId(o, "value").radius,
        center: byId(o, "value").center,
      });
    }
  );

  it("draws the halo above the value's arc and the tick above the halo, as the arc covers anything at its own z once the value passes the target", () => {
    const o = toOption(withTarget, r, theme);
    // ECharts' default z for a series.
    const z = (id: string) => byId(o, id).z ?? 2;

    expect(z("target-halo")).toBeGreaterThan(z("value"));
    expect(z("target")).toBeGreaterThan(z("target-halo"));
  });

  it.each([
    ["half way along", 50, 0, 100, 90],
    ["on a scale from a non-zero min", 50, 20, 100, 120],
    ["near the end of a large scale", 200_000, 0, 250_000, 18],
    ["at the start for a target below min", 5, 10, 100, 210],
    ["at the end for a target above max", 150, 0, 100, -30],
    ["at the start, not NaN, when max equals min", 100, 100, 100, 210],
  ])("puts the target's tick %s", (_, target, min, max, angle) => {
    const marker = byId(
      toOption(
        { ...withTarget, min },
        result(
          [
            ["spend", "number"],
            ["pace", "number"],
            ["budget", "number"],
          ],
          [[42, target, max]]
        ),
        theme
      ),
      "target"
    );

    expect(marker.startAngle).toBeCloseTo(angle);
    expect(marker.endAngle).toBeCloseTo(angle);
  });

  it("draws the target as a tick across the band, from outside it to past its inner edge, at any size", () => {
    const o = toOption(withTarget, r, theme);
    const marker = byId(o, "target");
    const { outside, inside } = tickEnds(marker);

    // Numbers are px; a percent string would be of the radius, while the band
    // is a fixed width.
    expect([
      marker.splitLine?.distance,
      marker.splitLine?.length,
      marker.axisLine?.lineStyle?.width,
    ]).toEqual([expect.any(Number), expect.any(Number), expect.any(Number)]);
    expect(outside).toBeGreaterThan(0);
    expect(inside).toBeGreaterThan(bandOf(byId(o, "value")));
  });

  it("draws only the tick for the target: one split line, nothing else, and no hover", () => {
    const marker = byId(toOption(withTarget, r, theme), "target");

    expect(marker).toMatchObject({
      splitNumber: 1,
      splitLine: { show: true, lineStyle: { color: theme.text } },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { show: false },
      progress: { show: false },
      pointer: { show: false },
      title: { show: false },
      silent: true,
    });
  });

  it("cuts a gap in the band around the tick: the halo's line spans exactly the band, in px", () => {
    const o = toOption(withTarget, r, theme);
    const halo = byId(o, "target-halo");
    const { outside, inside } = tickEnds(halo);

    expect([
      halo.splitLine?.distance,
      halo.splitLine?.length,
      halo.axisLine?.lineStyle?.width,
    ]).toEqual([expect.any(Number), expect.any(Number), expect.any(Number)]);
    expect(outside).toBeCloseTo(0);
    expect(inside).toBeCloseTo(bandOf(byId(o, "value")));
  });

  it("draws the halo wider than the tick, in the background colour, at the tick's angle, with nothing else, no text and no hover", () => {
    const o = toOption(withTarget, r, theme);
    const marker = byId(o, "target");
    const halo = byId(o, "target-halo");

    expect(halo).toMatchObject({
      startAngle: marker.startAngle,
      endAngle: marker.endAngle,
      splitNumber: 1,
      splitLine: { show: true, lineStyle: { color: theme.background } },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { show: false },
      progress: { show: false },
      pointer: { show: false },
      title: { show: false },
      detail: { show: false },
      silent: true,
    });
    expect(halo.splitLine?.lineStyle?.width).toBeGreaterThan(
      marker.splitLine?.lineStyle?.width ?? Infinity
    );
  });

  it.each([
    ["with a target", withTarget],
    ["without a target", withoutTarget],
  ])("centres the value on the gauge, at 18px, %s", (_, spec) => {
    const value = byId(toOption(spec, r, theme), "value");

    expect(value.detail).toMatchObject({ offsetCenter: [0, 0], fontSize: 18 });
  });

  it.each([
    ["with the unit", { unit: "USD" }, 50, "Target 50 USD"],
    ["without a unit", {}, 50, "Target 50"],
    [
      "with the decimals set",
      { decimals: 1 },
      50,
      `Target ${(50).toLocaleString(undefined, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })}`,
    ],
    [
      "grouped",
      { unit: "USD" },
      200_000,
      `Target ${(200_000).toLocaleString()} USD`,
    ],
  ])("names the tick with the target %s", (_, spec, target, text) => {
    const marker = byId(
      toOption({ ...withTarget, ...spec }, r, theme),
      "target"
    );

    expect(marker.detail?.formatter?.(target)).toBe(text);
  });

  it("shows the target's text in the arc's open bottom, level with its ends at any size, smaller, not bold and in the secondary colour", () => {
    const o = toOption(withTarget, r, theme);
    const marker = byId(o, "target");

    expect(marker.detail?.show).not.toBe(false);
    expect(marker.detail?.offsetCenter).toEqual([0, "50%"]);
    expect(marker.detail?.fontSize).toBeLessThan(
      byId(o, "value").detail?.fontSize ?? 0
    );
    expect(marker.detail?.color).toBe(theme.textSecondary);
    expect(marker.detail?.fontWeight).toBe("normal");
  });

  it.each(
    TIER_SIZES.flatMap(([name, size]) =>
      ["value", "target"].map((id): [string, string, Size] => [name, id, size])
    )
  )(
    "fits the %s tier's %s text's line to its font, with no padding",
    (_, id, size) => {
      const o = toOption(withTarget, r, theme);
      const [width, height] = size(thresholds(o));
      const read = (path: string) => effectiveAt(o, width, height, id, path);
      const fontSize = Number(read("detail.fontSize"));

      expect(read("detail.lineHeight")).toBeGreaterThanOrEqual(fontSize);
      expect(read("detail.lineHeight")).toBeLessThanOrEqual(fontSize + 6);
      expect(read("detail.padding")).toBe(0);
    }
  );

  it.each(TIER_SIZES)(
    "keeps the value centred and the target text in the arc's open bottom in the %s tier",
    (_, size) => {
      const o = toOption(withTarget, r, theme);
      const [width, height] = size(thresholds(o));

      expect([
        effectiveAt(o, width, height, "value", "detail.offsetCenter"),
        effectiveAt(o, width, height, "target", "detail.offsetCenter"),
      ]).toEqual([
        [0, 0],
        [0, "50%"],
      ]);
    }
  );

  it("has a media default, with no query, so growing out of a tier restores the full one", () => {
    expect(
      mediaOf(toOption(withTarget, r, theme)).filter((m) => !m.query)
    ).toHaveLength(1);
  });

  const setups = [
    ["with a target", withTarget, theme],
    ["with a target but no background colour", withTarget, noBackground],
    ["without a target", withoutTarget, theme],
  ] as const;

  it.each(setups)(
    "sets the same properties of the same series in every media entry, the default included, %s, so no size change leaves one behind",
    (_, spec, chartTheme) => {
      const sets = mediaOf(toOption(spec, r, chartTheme)).map((m) =>
        pathsSet(m.option)
      );

      expect(sets).toEqual(sets.map(() => sets[0]));
      expect(sets[0]).toEqual(
        expect.arrayContaining([
          "series.value.splitNumber",
          "series.value.detail.fontSize",
          "series.value.axisLabel.fontSize",
        ])
      );
    }
  );

  it.each(setups)(
    "names in its media, by id, only series it draws %s",
    (_, spec, chartTheme) => {
      const o = toOption(spec, r, chartTheme);
      const drawn = gauges(o).map((s) => s.id);
      const named = mediaOf(o).flatMap((m) =>
        (m.option.series ?? []).map((s) => s.id)
      );

      expect(
        named.filter((id) => id === undefined || !drawn.includes(id))
      ).toEqual([]);
    }
  );

  it("switches tier at two sizes, both between 160 and 260", () => {
    const sizes = thresholds(toOption(withTarget, r, theme));

    expect(sizes).toEqual([expect.any(Number), expect.any(Number)]);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(160);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(260);
  });

  it("keeps the full tier in the base option, as the media default does", () => {
    const o = toOption(withTarget, r, theme);

    expect(
      tier((id, path) =>
        at(
          gauges(o).find((s) => s.id === id),
          path
        )
      )
    ).toEqual(FULL);
  });

  // The larger threshold is the compact tier's and the smaller the tiny one's:
  // the rows at each threshold check that order.
  it.each<[string, Size]>([
    ["at 344 x 265, the demo's size", () => [344, 265]],
    ["at 1000 x 240", () => [1000, 240]],
    ["at 240 x 1000", () => [240, 1000]],
    [
      "one px past the compact threshold",
      ([compact]) => [compact + 1, compact + 1],
    ],
  ])("shows six labels and full-size text %s", (_, size) => {
    const o = toOption(withTarget, r, theme);

    expect(tierAt(o, ...size(thresholds(o)))).toEqual(FULL);
  });

  it.each<[string, Size]>([
    ["at the compact threshold, by width", ([compact]) => [compact, 1000]],
    ["at the compact threshold, by height", ([compact]) => [1000, compact]],
    [
      "one px past the tiny threshold, by width",
      ([, tiny]) => [tiny + 1, 1000],
    ],
    [
      "one px past the tiny threshold, by height",
      ([, tiny]) => [1000, tiny + 1],
    ],
  ])("shows only the end labels, with full-size text, %s", (_, size) => {
    const o = toOption(withTarget, r, theme);

    expect(tierAt(o, ...size(thresholds(o)))).toMatchObject({
      splitNumber: 1,
      value: FULL.value,
    });
  });

  it.each<[string, Size]>([
    ["at 600 x 150", () => [600, 150]],
    ["at 150 x 600", () => [150, 600]],
    ["at the tiny threshold, by width", ([, tiny]) => [tiny, 1000]],
    ["at the tiny threshold, by height", ([, tiny]) => [1000, tiny]],
  ])("shows only the end labels, with smaller text, %s", (_, size) => {
    const o = toOption(withTarget, r, theme);
    const tiny = tierAt(o, ...size(thresholds(o)));

    expect(tiny.splitNumber).toBe(1);
    expect(tiny.value).toBeLessThan(FULL.value);
    expect(tiny.target).toBeLessThan(FULL.target);
    expect(tiny.label).toBeLessThan(FULL.label);
  });

  // The ticks ECharts labels round the arc (_renderTicks), six in the full tier.
  const ticksOf = (min: number, max: number) =>
    Array.from({ length: 6 }, (_, i) => min + (i * (max - min)) / 5);

  it.each([
    [
      "compact, decimals and all, on a scale to 20,000",
      12_345.67,
      0,
      20_000,
      2,
      compact,
    ],
    [
      "in full with its decimals on a scale to 5,000",
      3_456.78,
      0,
      5_000,
      2,
      (n: number) => fixed(n, 2),
    ],
    [
      "compact on a scale from -15,000 to 0",
      -7_500,
      -15_000,
      0,
      undefined,
      compact,
    ],
  ])(
    "labels every tick of the arc in one format: %s",
    (_, value, min, max, decimals, expected) => {
      const format = byId(
        toOption(
          { type: "gauge", value: "spend", max: "budget", min, decimals },
          result(
            [
              ["spend", "number"],
              ["budget", "number"],
            ],
            [[value, max]]
          ),
          theme
        ),
        "value"
      ).axisLabel?.formatter;
      const ticks = ticksOf(min, max);

      expect(ticks.map((tick) => format?.(tick))).toEqual(ticks.map(expected));
    }
  );
});
