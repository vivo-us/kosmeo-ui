import { describe, expect, it } from "vitest";
import { toChartData } from "../data.js";

describe("toChartData", () => {
  const orders = [
    { day: "2026-05-01", total: { amount: 12 }, region: "eu" },
    { day: "2026-05-02", total: { amount: 30 }, region: "us" },
  ];

  it("makes one row per object, a value per column by its name or get", () => {
    expect(
      toChartData(orders, [
        { name: "day", type: "date" },
        { name: "total", type: "number", get: (o) => o.total.amount },
        { name: "region", type: "string" },
      ])
    ).toEqual({
      columns: [
        { name: "day", type: "date" },
        { name: "total", type: "number" },
        { name: "region", type: "string" },
      ],
      rows: [
        ["2026-05-01", 12, "eu"],
        ["2026-05-02", 30, "us"],
      ],
    });
  });

  it("gives undefined for a property an object lacks", () => {
    expect(
      toChartData([{ a: 1 }], [{ name: "b", type: "number" }]).rows
    ).toEqual([[undefined]]);
  });
});
