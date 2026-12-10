import { formatAxisNumber, formatDateLabel, formatNumber } from "./format.js";
import { CHART_COLORS, type ChartTheme } from "./theme.js";
import type { EChartsOption } from "echarts";
import type { ChartData } from "./data.js";

interface SpecBase {
  /** Show the legend when there is more than one series or slice; default true. */
  legend?: boolean;
  /** Decimal places in tooltips and axes; by default none for a whole number, else 2. */
  decimals?: number;
}

/** A chart of `y` columns against an `x` column. */
export interface CartesianSpec extends SpecBase {
  /** The column along the bottom (a time, value or category axis, by its type). */
  x: string;
  /** The number columns drawn, one series each. */
  y: string[];
  /** A column whose values split each `y` into one series per value. */
  series?: string;
  /** Columns of `y` drawn against a second axis, on the right. */
  rightAxis?: string[];
}

export interface LineSpec extends CartesianSpec {
  type: "line";
}

export interface AreaSpec extends CartesianSpec {
  type: "area";
  stacked?: boolean;
}

export interface BarSpec extends CartesianSpec {
  type: "bar";
  stacked?: boolean;
  /** Bars run left to right, the first row at the top. */
  horizontal?: boolean;
}

/** One slice per row. */
export interface PieSpec extends SpecBase {
  type: "pie";
  /** The column naming each slice. */
  label: string;
  /** The number column sizing each slice. */
  value: string;
  donut?: boolean;
}

/** The first row's value as an arc between `min` and `max`. */
export interface GaugeSpec {
  type: "gauge";
  value: string;
  /** The column holding the end of the scale. */
  max: string;
  /** A column's name, or a fixed number; 0 when left out. */
  min?: string | number;
  /** A column whose value is marked on the arc. */
  target?: string;
  /** Shown after the value: "USD", "%". */
  unit?: string;
  decimals?: number;
}

/** What to draw from a `ChartData`, naming its columns. */
export type ChartSpec = LineSpec | AreaSpec | BarSpec | PieSpec | GaugeSpec;

/**
 * A chart shows at most this many series or slices, one per palette colour.
 * Past it the largest MAX_SERIES - 1 keep their own and the rest fold into "Other".
 */
export const MAX_SERIES = CHART_COLORS;
const OTHER = "Other";

function indexOfColumn(result: ChartData, name: string): number {
  const i = result.columns.findIndex((c) => c.name === name);
  if (i < 0) throw new Error(`The data has no column "${name}".`);
  return i;
}

const toNumber = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

type Point = [unknown, number | null];

type XAxisType = "time" | "value" | "category";

/** The x axis a column type is drawn on. */
const xAxisTypeOf = (type: string): XAxisType =>
  type === "date" || type === "timestamp"
    ? "time"
    : type === "number"
      ? "value"
      : "category";

/** An x value's place on a time or value axis; null when it has none (drawn last). */
const xPosition = (v: unknown, axis: XAxisType): number | null => {
  if (axis !== "time") return toNumber(v);
  if (typeof v !== "string" && typeof v !== "number") return null;
  const t = new Date(v).getTime();
  return Number.isNaN(t) ? null : t;
};

/** The identity of an x value: equal instants or numbers are one x, whatever their spelling. */
const xKeyOf = (v: unknown, axis: XAxisType): string => {
  const at = axis === "category" ? null : xPosition(v, axis);
  return at === null ? `s:${String(v ?? "(none)")}` : `n:${at}`;
};

/** Nulls last; otherwise ascending. */
const byPosition = (a: number | null, b: number | null) =>
  a === null ? (b === null ? 0 : 1) : b === null ? -1 : a - b;

/**
 * The points in order of x on a time or value axis, where a line joins them
 * in the order given; a category axis keeps the rows' order. Stable.
 */
const inOrder = (points: Point[], axis: XAxisType): Point[] => {
  if (axis === "category") return points;
  return points
    .map((p) => ({ p, at: xPosition(p[0], axis) }))
    .sort((a, b) => byPosition(a.at, b.at))
    .map(({ p }) => p);
};

interface BuiltSeries {
  name: string;
  /** Whether this is the folded "Other" series. */
  other: boolean;
  /** Whether it is drawn against the right axis. */
  right: boolean;
  points: Point[];
}

/**
 * One series per (series value, y column), in order of first appearance.
 * Past MAX_SERIES, the MAX_SERIES - 1 largest by total keep their own, largest
 * first, and the rest are summed per x into one "Other", last.
 */
function buildSeries(
  chart: CartesianSpec,
  result: ChartData,
  axis: XAxisType
): BuiltSeries[] {
  const xi = indexOfColumn(result, chart.x);
  const yis = chart.y.map((y) => indexOfColumn(result, y));
  const si = chart.series ? indexOfColumn(result, chart.series) : -1;

  const keys: string[] = [];
  const groups = new Map<string, unknown[][]>();
  for (const row of result.rows) {
    const key = si < 0 ? "" : String(row[si] ?? "(none)");
    let group = groups.get(key);
    if (!group) {
      group = [];
      groups.set(key, group);
      keys.push(key);
    }
    group.push(row);
  }

  const right = new Set(chart.rightAxis ?? []);
  const name = (key: string, y: string) =>
    si < 0 ? y : chart.y.length > 1 ? `${key} · ${y}` : key;
  const all: BuiltSeries[] = [];
  for (const key of keys)
    chart.y.forEach((y, j) => {
      all.push({
        name: name(key, y),
        other: false,
        right: right.has(y),
        points: groups.get(key)!.map((r) => [r[xi], toNumber(r[yis[j]])]),
      });
    });

  let out = all;
  if (all.length > MAX_SERIES) {
    const total = (s: BuiltSeries) =>
      s.points.reduce((sum, [, y]) => sum + (y ?? 0), 0);
    const ranked = all
      .map((s) => ({ s, total: total(s) }))
      .sort((a, b) => b.total - a.total)
      .map(({ s }) => s);
    const sums = new Map<string, Point>();
    const folded = ranked.slice(MAX_SERIES - 1);
    for (const s of folded)
      for (const [x, y] of s.points) {
        const k = xKeyOf(x, axis);
        const at = sums.get(k);
        if (at) at[1] = (at[1] ?? 0) + (y ?? 0);
        else sums.set(k, [x, y ?? 0]);
      }
    out = [
      ...ranked.slice(0, MAX_SERIES - 1),
      {
        name: OTHER,
        other: true,
        // On the right only when everything folded into it is.
        right: folded.every((s) => s.right),
        points: [...sums.values()],
      },
    ];
  }
  return out.map((s) => ({ ...s, points: inOrder(s.points, axis) }));
}

/** Each x's first row, by its key: the order a category axis lists them in. */
function rowOrder(
  result: ChartData,
  xi: number,
  axis: XAxisType
): Map<string, number> {
  const order = new Map<string, number>();
  for (const row of result.rows) {
    const key = xKeyOf(row[xi], axis);
    if (!order.has(key)) order.set(key, order.size);
  }
  return order;
}

/**
 * Every series given a value at every x of the union of their x values, so
 * stacks and grouped bars line up by x (ECharts stacks by index). Missing is
 * 0. The union is in order of x on a time or value axis, else of the rows,
 * whatever order the series come in.
 */
function alignSeries(
  series: BuiltSeries[],
  axis: XAxisType,
  order: Map<string, number>
): {
  xs: { key: string; raw: unknown; at: number | null }[];
  values: number[][];
} {
  const union = new Map<
    string,
    { key: string; raw: unknown; at: number | null; first: number }
  >();
  for (const s of series)
    for (const [x] of s.points) {
      const key = xKeyOf(x, axis);
      if (!union.has(key))
        union.set(key, {
          key,
          raw: x,
          at: axis === "category" ? null : xPosition(x, axis),
          first: order.get(key) ?? Infinity,
        });
    }
  const xs = [...union.values()].sort((a, b) =>
    axis === "category"
      ? a.first - b.first
      : byPosition(a.at, b.at) || a.first - b.first
  );
  const index = new Map(xs.map((x, i) => [x.key, i]));
  const values = series.map((s) => {
    const row = xs.map(() => 0);
    for (const [x, y] of s.points) row[index.get(xKeyOf(x, axis))!] += y ?? 0;
    return row;
  });
  return { xs, values };
}

/** The palette's colour at `i`; undefined when its token is unset, which leaves it to ECharts. */
const colourAt = (theme: ChartTheme, i: number) =>
  theme.palette[i] || undefined;

/** A gauge: the first row's value as a progress arc, a pointer at the target. */
function gaugeOption(
  chart: GaugeSpec,
  result: ChartData,
  theme: ChartTheme
): EChartsOption {
  const row = result.rows[0];
  if (!row) throw new Error("The data has no rows.");
  const at = (name: string) => toNumber(row[indexOfColumn(result, name)]);
  // Without a value or an end of scale there is nothing to draw: the
  // chart's note says so rather than drawing 0 of 100. A null target only
  // drops the marker.
  const value = at(chart.value);
  const max = at(chart.max);
  if (value === null) throw new Error("No data: the value is empty.");
  if (max === null) throw new Error("No data: the maximum is empty.");
  const target = chart.target === undefined ? null : at(chart.target);
  const min =
    typeof chart.min === "number"
      ? chart.min
      : chart.min
        ? (at(chart.min) ?? 0)
        : 0;
  const fmt = (v: unknown) => formatNumber(v, chart.decimals);
  const scale = {
    min,
    max,
    startAngle: 210,
    endAngle: -30,
    radius: "90%",
    center: ["50%", "62%"],
    // Six labels round the arc: more crowd each other in a small panel.
    splitNumber: 5,
  };
  const series: unknown[] = [
    {
      ...scale,
      type: "gauge",
      color: colourAt(theme, 0),
      progress: { show: true, width: 14 },
      axisLine: { lineStyle: { width: 14, color: [[1, theme.border]] } },
      pointer: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: {
        color: theme.textSecondary,
        distance: 22,
        fontSize: 11,
        formatter: (v: number) => formatAxisNumber(v, chart.decimals),
      },
      anchor: { show: false },
      title: { show: false },
      detail: {
        valueAnimation: true,
        // Below the pointer, clear of the labels round the arc and at its ends.
        offsetCenter: [0, "22%"],
        color: theme.text,
        fontSize: 22,
        formatter: (v: number) =>
          chart.unit ? `${fmt(v)} ${chart.unit}` : fmt(v),
      },
      data: [{ value }],
    },
  ];
  if (target !== null)
    series.push({
      ...scale,
      type: "gauge",
      pointer: {
        show: true,
        length: "100%",
        width: 3,
        offsetCenter: [0, 0],
        itemStyle: { color: theme.text },
      },
      progress: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      anchor: { show: false },
      title: { show: false },
      detail: { show: false },
      silent: true,
      data: [{ value: target, name: "Target" }],
    });
  return {
    backgroundColor: "transparent",
    textStyle: { color: theme.text },
    tooltip: {
      valueFormatter: fmt,
      backgroundColor: theme.background,
      borderColor: theme.border,
      textStyle: { color: theme.text },
    },
    series,
  } as EChartsOption;
}

/** Past this, Intl throws (from 101) or the places mean nothing to a reader. */
const MAX_DECIMALS = 20;

/** The ECharts option for a line, area, bar, pie or gauge chart over chart data. Pure. */
export function toOption(
  chart: ChartSpec,
  result: ChartData,
  theme: ChartTheme
): EChartsOption {
  // Checked here, where Chart shows the error as its note: a bad value would
  // otherwise throw from ECharts' label formatters, inside a React effect.
  const { decimals } = chart;
  if (
    decimals !== undefined &&
    !(Number.isInteger(decimals) && decimals >= 0 && decimals <= MAX_DECIMALS)
  )
    throw new Error(
      `"decimals" must be a whole number from 0 to ${MAX_DECIMALS}, not ${decimals}.`
    );
  if (chart.type === "gauge") return gaugeOption(chart, result, theme);

  const fmt = (v: unknown) => formatNumber(v, chart.decimals);
  const textStyle = { color: theme.textSecondary };
  const base = {
    ...(theme.palette.some(Boolean) && { color: theme.palette }),
    backgroundColor: "transparent",
    textStyle: { color: theme.text },
    tooltip: {
      trigger: chart.type === "pie" ? "item" : "axis",
      valueFormatter: fmt,
      backgroundColor: theme.background,
      borderColor: theme.border,
      textStyle: { color: theme.text },
    },
  } as const;

  if (chart.type === "pie") {
    const li = indexOfColumn(result, chart.label);
    const vi = indexOfColumn(result, chart.value);
    let slices: { name: string; value: number; other?: true }[] =
      result.rows.map((r) => ({
        name: String(r[li] ?? "(none)"),
        value: toNumber(r[vi]) ?? 0,
      }));
    if (slices.length > MAX_SERIES) {
      const ranked = [...slices].sort((a, b) => b.value - a.value);
      const rest = ranked.slice(MAX_SERIES - 1);
      slices = [
        ...ranked.slice(0, MAX_SERIES - 1),
        {
          name: OTHER,
          value: rest.reduce((sum, s) => sum + s.value, 0),
          other: true,
        },
      ];
    }
    let slot = 0;
    const data = slices.map(({ name, value, other }) => ({
      name,
      value,
      itemStyle: {
        color: other ? theme.textSecondary : colourAt(theme, slot++),
      },
    }));
    return {
      ...base,
      legend: {
        show: chart.legend !== false,
        type: "scroll",
        bottom: 0,
        textStyle,
      },
      series: [
        {
          type: "pie",
          // Room beside the pie for its slices' labels.
          radius: chart.donut ? ["38%", "60%"] : "60%",
          center: ["50%", "45%"],
          data,
          label: { color: theme.text, width: 100, overflow: "break" },
        },
      ],
    };
  }

  const xi = indexOfColumn(result, chart.x);
  const axis = xAxisTypeOf(result.columns[xi].type);
  const isDate = result.columns[xi].type === "date";
  const bar = chart.type === "bar";
  const horizontal = bar && chart.horizontal === true;
  const stacked = (chart.type === "area" || bar) && chart.stacked === true;
  const categories = bar || axis === "category";

  const built = buildSeries(chart, result, axis);
  let slot = 0;
  const colourOf = (s: BuiltSeries) =>
    s.other ? theme.textSecondary : colourAt(theme, slot++);
  const styled = built.map((s) => ({ s, color: colourOf(s) }));

  // Bars always sit on a category axis, aligned by x; so do stacked areas
  // (on their own axis), so every stack is summed at the right x.
  const aligned = bar || stacked;
  // Each axis stacks its own series: a sum across two scales means nothing.
  const twoAxes = !horizontal && built.some((s) => s.right);
  // A category axis is given its categories, else ECharts lists them in the
  // order the series first name them.
  const { xs, values } =
    aligned || categories
      ? alignSeries(built, axis, rowOrder(result, xi, axis))
      : { xs: [], values: [] };

  // ECharts reads a date-only string in the viewer's zone, and a category by
  // its name on the axis.
  const xValue = (x: unknown) =>
    axis === "time"
      ? (xPosition(x, axis) ?? x)
      : axis === "category"
        ? String(x ?? "(none)")
        : x;

  // A line visits a category axis's x values in the axis's order, not its
  // own rows', or it would double back.
  const atAxis = new Map(xs.map((x, j) => [x.key, j]));
  const pointsOf = (s: BuiltSeries) =>
    axis === "category"
      ? [...s.points].sort(
          ([a], [b]) =>
            atAxis.get(xKeyOf(a, axis))! - atAxis.get(xKeyOf(b, axis))!
        )
      : s.points;

  const series = styled.map(({ s, color }, i) => ({
    name: s.name,
    type: bar ? ("bar" as const) : ("line" as const),
    color,
    ...(twoAxes && { yAxisIndex: s.right ? 1 : 0 }),
    ...(chart.type === "area" ? { areaStyle: {} } : {}),
    ...(stacked ? { stack: twoAxes && s.right ? "right" : "total" } : {}),
    ...(bar
      ? stacked
        ? { itemStyle: { borderColor: theme.background, borderWidth: 1 } }
        : {}
      : { showSymbol: false }),
    data: bar
      ? values[i]
      : aligned
        ? xs.map((x, j) => [xValue(x.raw), values[i][j]])
        : pointsOf(s).map(([x, y]) => [xValue(x), y]),
  }));

  const label = (x: { raw: unknown; at: number | null }) =>
    axis === "time" && x.at !== null
      ? formatDateLabel(x.at, isDate)
      : String(x.raw ?? "(none)");
  const categoryAxis = {
    type: bar ? "category" : axis,
    ...(categories && { data: xs.map(label) }),
    // A label that would overlap its neighbour is dropped, not drawn over it.
    axisLabel: { ...textStyle, hideOverlap: true },
    axisLine: { lineStyle: { color: theme.border } },
    // ECharts draws a y category axis from the bottom; rows read top-down.
    ...(horizontal && { inverse: true }),
  } as const;
  const valueAxis = {
    type: "value",
    axisLabel: {
      ...textStyle,
      formatter: (v: number) => formatAxisNumber(v, chart.decimals),
    },
    splitLine: { lineStyle: { color: theme.border } },
  } as const;

  return {
    ...base,
    // A date (a bucket's first day) is a day, not an instant: placed at its UTC
    // midnight (xValue) and labelled there, never shifted into the viewer's
    // zone (a Los Angeles viewer would see the day before).
    ...(axis === "time" && isDate && { useUTC: true }),
    // ECharts 6's form of `containLabel`, which needs a legacy module.
    grid: {
      left: 12,
      right: 16,
      top: 16,
      bottom: 36,
      outerBoundsMode: "same",
      outerBoundsContain: "axisLabel",
    },
    legend: {
      show: chart.legend !== false && series.length > 1,
      type: "scroll",
      bottom: 0,
      textStyle,
    },
    xAxis: horizontal ? valueAxis : categoryAxis,
    yAxis: horizontal
      ? categoryAxis
      : twoAxes
        ? [
            valueAxis,
            // Its own scale; the left axis's grid lines are enough.
            { ...valueAxis, position: "right", splitLine: { show: false } },
          ]
        : valueAxis,
    series,
  } as EChartsOption;
}
