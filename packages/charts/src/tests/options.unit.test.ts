import { formatAxisNumber, formatNumber } from "../format.js";
import { MAX_SERIES, toOption } from "../options.js";
import type { ChartSpec } from "../options.js";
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
  legend: { show?: boolean };
}
const opt = (o: unknown) => o as Option & { yAxis: Axis };
const optTwoAxes = (o: unknown) => o as Option & { yAxis: Axis[] };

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
  const fixed = (n: number, places: number) =>
    n.toLocaleString(undefined, {
      minimumFractionDigits: places,
      maximumFractionDigits: places,
    });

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
  const compact = (n: number) =>
    new Intl.NumberFormat(undefined, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(n);

  it("shortens values from 10,000 up, so the last label fits the chart", () => {
    expect(formatAxisNumber(5_000_000)).toBe(compact(5_000_000));
    expect(formatAxisNumber(250_000, 2)).toBe(compact(250_000));
    expect(formatAxisNumber(-12_500)).toBe(compact(-12_500));
  });

  it("keeps smaller values as they are, with their decimals", () => {
    expect(formatAxisNumber(9_999)).toBe((9_999).toLocaleString());
    expect(formatAxisNumber(2, 1)).toBe("2.0");
  });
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
    const marker = o.series[1];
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
});
