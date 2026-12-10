/**
 * How a column's values are read: a `date` or `timestamp` is drawn on a time
 * axis, a `number` on a value axis, and anything else as categories.
 */
export type ColumnType = "string" | "number" | "date" | "timestamp" | "boolean";

/** A column of chart data: its name, which a chart's props refer to, and type. */
export interface ChartColumn {
  name: string;
  /** One of `ColumnType`; any other type (a query engine's own) is drawn as categories. */
  type: ColumnType | (string & Record<never, never>);
}

/** What every chart draws: named, typed columns and rows of values in their order. */
export interface ChartData {
  columns: ChartColumn[];
  rows: unknown[][];
}

/**
 * Chart data from a list of objects, such as a REST response: one row per
 * object, holding each column's value from the property of its name, or `get`.
 *
 *   toChartData(orders, [
 *     { name: "day", type: "date" },
 *     { name: "total", type: "number", get: (o) => o.amount.value },
 *   ]);
 */
export function toChartData<T>(
  objects: readonly T[],
  columns: readonly (ChartColumn & { get?: (object: T) => unknown })[]
): ChartData {
  return {
    columns: columns.map(({ name, type }) => ({ name, type })),
    rows: objects.map((object) =>
      columns.map(({ name, get }) =>
        get ? get(object) : (object as Record<string, unknown>)[name]
      )
    ),
  };
}
