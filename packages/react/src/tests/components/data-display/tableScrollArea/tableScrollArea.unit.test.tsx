import DataTable from "../../../../components/data-display/dataTable/index.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Table from "../../../../components/data-display/table/index.js";
import { act, render, screen } from "@testing-library/react";
import { createRef } from "react";

const columns = [{ title: "Name", dataKey: "name" as const }];
const people = [{ name: "Ada" }];
const rows = people.map((data, index) => ({ index, data }));

let resize: () => void;

/** jsdom has no layout, so give the table and the area around it a width. */
const setWidths = (tableWidth: number, areaWidth: number) => {
  const table = screen.getByRole("table");
  Object.defineProperty(table, "offsetWidth", {
    configurable: true,
    value: tableWidth,
  });
  Object.defineProperty(table.parentElement, "clientWidth", {
    configurable: true,
    value: areaWidth,
  });
  act(() => resize());
};

const scrollArea = () =>
  screen.queryByRole("region", { name: "Scrollable table" });

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    }
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("a table wider than its container", () => {
  it.each([
    ["Table", () => <Table columns={columns} rows={people} />],
    ["DataTable", () => <DataTable columns={columns} rows={rows} />],
  ])("scrolls %s in an area the keyboard can reach", (_, table) => {
    render(table());

    setWidths(500, 300);

    expect(scrollArea()).toHaveClass("k-table-scroll-area-active");
    expect(scrollArea()).toHaveAttribute("tabindex", "0");
  });

  it("stops scrolling once the table fits", () => {
    render(<Table columns={columns} rows={people} />);
    setWidths(500, 300);

    setWidths(500, 500);

    expect(scrollArea()).not.toBeInTheDocument();
  });

  it("leaves a DataTable to its scroll parent", () => {
    const parent = createRef<HTMLDivElement>();
    render(
      <div ref={parent} data-testid="parent">
        <DataTable columns={columns} rows={rows} scrollParentRef={parent} />
      </div>
    );

    expect(screen.getByRole("table").parentElement).toBe(
      screen.getByTestId("parent")
    );
  });
});
