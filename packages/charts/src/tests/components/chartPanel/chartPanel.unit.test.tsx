import { act, fireEvent, render, screen } from "@testing-library/react";
import ChartPanel from "../../../components/chartPanel/index.js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "@testing-library/user-event";
import { Dropdown } from "@kosmeo-ui/react";
import { useState } from "react";

describe("ChartPanel", () => {
  it("is a region named by its title, holding its content", () => {
    render(
      <ChartPanel title="Revenue">
        <p>the chart</p>
      </ChartPanel>
    );

    const panel = screen.getByRole("region", { name: "Revenue" });
    expect(panel).toHaveClass("k-chart-panel");
    expect(panel).toHaveTextContent("the chart");
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent(
      "Revenue"
    );
  });

  it("uses the heading level given", () => {
    render(<ChartPanel title="Revenue" as="h2" />);

    expect(screen.getByRole("heading", { level: 2 })).toBeVisible();
  });

  it("shows its status and actions in the header", () => {
    render(
      <ChartPanel
        title="Revenue"
        status="Updated 10:42"
        actions={<button type="button">Refresh</button>}
      />
    );

    expect(screen.getByText("Updated 10:42")).toHaveClass(
      "k-chart-panel-status"
    );
    expect(screen.getByRole("button", { name: "Refresh" })).toBeVisible();
  });

  it("shows its message instead of its content", () => {
    render(
      <ChartPanel title="Revenue" message="The query failed.">
        <p>the chart</p>
      </ChartPanel>
    );

    expect(screen.getByText("The query failed.")).toBeVisible();
    expect(screen.queryByText("the chart")).not.toBeInTheDocument();
  });

  it.each([false, ""])("shows its content for a message of %j", (message) => {
    render(
      <ChartPanel title="Revenue" message={message}>
        <p>the chart</p>
      </ChartPanel>
    );

    expect(screen.getByText("the chart")).toBeVisible();
  });

  it("treats a list of false children as nothing to show", () => {
    const { container } = render(
      <ChartPanel title="Revenue" loading>
        {false}
        {false}
      </ChartPanel>
    );

    expect(
      container.querySelector(".k-chart-panel-body .k-spinner")
    ).toBeInTheDocument();
  });

  it("shows a spinner in the body while loading with nothing to show", () => {
    const { container } = render(<ChartPanel title="Revenue" loading />);

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(
      container.querySelector(".k-chart-panel-body .k-spinner")
    ).toBeInTheDocument();
    expect(screen.getByRole("region")).toHaveAttribute("aria-busy", "true");
  });

  it("keeps its content while loading, with a spinner in the header", () => {
    const { container } = render(
      <ChartPanel title="Revenue" loading>
        <p>the chart</p>
      </ChartPanel>
    );

    expect(screen.getByText("the chart")).toBeVisible();
    expect(
      container.querySelector(".k-chart-panel-actions .k-spinner")
    ).toBeInTheDocument();
  });

  it("shows a spinner in the header while loading over its message", () => {
    const { container } = render(
      <ChartPanel title="Revenue" message="The query failed." loading />
    );

    expect(screen.getByText("The query failed.")).toBeVisible();
    expect(
      container.querySelector(".k-chart-panel-actions .k-spinner")
    ).toBeInTheDocument();
  });

  it("treats a false child as nothing to show, with the spinner in the body", () => {
    const { container } = render(
      <ChartPanel title="Revenue" loading>
        {false}
      </ChartPanel>
    );

    expect(
      container.querySelector(".k-chart-panel-body .k-spinner")
    ).toBeInTheDocument();
    expect(
      container.querySelector(".k-chart-panel-actions")
    ).not.toBeInTheDocument();
  });

  it.each([
    ["status", null],
    ["status", false],
    ["status", ""],
    ["footer", null],
    ["footer", false],
    ["footer", ""],
  ])("renders no %s for %j", (prop, value) => {
    const { container } = render(
      <ChartPanel title="Revenue" {...{ [prop]: value }} />
    );

    expect(
      container.querySelector(`.k-chart-panel-${prop}`)
    ).not.toBeInTheDocument();
  });

  it("is not busy when not loading", () => {
    render(<ChartPanel title="Revenue" />);

    expect(screen.getByRole("region")).not.toHaveAttribute("aria-busy");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows its footer under the body", () => {
    render(
      <ChartPanel title="Revenue" footer="Showing the first 1,000 rows." />
    );

    expect(screen.getByText("Showing the first 1,000 rows.")).toHaveClass(
      "k-chart-panel-footer"
    );
  });

  it("adds its className", () => {
    render(<ChartPanel title="Revenue" className="wide" />);

    expect(screen.getByRole("region")).toHaveClass("k-chart-panel wide", {
      exact: true,
    });
  });
});

describe("ChartPanel folding actions", () => {
  let resize: (width: number) => void = () => {};
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: ResizeObserverCallback) {
          resize = (width) =>
            act(() =>
              callback(
                [{ contentRect: { width } } as ResizeObserverEntry],
                this as unknown as ResizeObserver
              )
            );
        }
        observe() {}
        unobserve() {}
        // A disconnected observer reports no more sizes.
        disconnect() {
          resize = () => {};
        }
      }
    );
  });

  const actions = (
    <>
      <button type="button">Refresh</button>
      <button type="button">Edit</button>
    </>
  );

  it("shows its actions inline when wide enough", () => {
    render(<ChartPanel title="Revenue" actions={actions} />);
    resize(600);

    expect(screen.getByRole("button", { name: "Refresh" })).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "More actions" })
    ).not.toBeInTheDocument();
  });

  it("folds its actions behind More actions when narrow", async () => {
    const user = userEvent.setup();
    render(<ChartPanel title="Revenue" actions={actions} />);
    resize(300);
    const more = screen.getByRole("button", { name: "More actions" });

    expect(screen.queryByRole("button", { name: "Refresh" })).toBeNull();
    expect(more).toHaveAttribute("aria-expanded", "false");

    await user.click(more);

    expect(more).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("group", { name: "Panel actions" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Refresh" })).toHaveFocus();
  });

  it("closes the menu when an action is taken", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    render(
      <ChartPanel
        title="Revenue"
        actions={
          <button type="button" onClick={onEdit}>
            Edit
          </button>
        }
      />
    );
    resize(300);
    await user.click(screen.getByRole("button", { name: "More actions" }));

    await user.click(screen.getByRole("button", { name: "Edit" }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("group", { name: "Panel actions" })).toBeNull();
  });

  it("closes on Escape, back on its trigger", async () => {
    const user = userEvent.setup();
    render(<ChartPanel title="Revenue" actions={actions} />);
    resize(300);
    const more = screen.getByRole("button", { name: "More actions" });
    await user.click(more);

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("group", { name: "Panel actions" })).toBeNull();
    expect(more).toHaveFocus();
  });

  it("closes on a click outside", async () => {
    const user = userEvent.setup();
    render(<ChartPanel title="Revenue" actions={actions} />);
    resize(300);
    await user.click(screen.getByRole("button", { name: "More actions" }));

    await user.click(screen.getByRole("heading", { name: "Revenue" }));

    expect(screen.queryByRole("group", { name: "Panel actions" })).toBeNull();
  });

  it("folds below the width given, and never with 0", () => {
    const { rerender } = render(
      <ChartPanel title="Revenue" actions={actions} foldActionsBelow={200} />
    );
    resize(300);
    expect(screen.getByRole("button", { name: "Refresh" })).toBeVisible();

    rerender(
      <ChartPanel title="Revenue" actions={actions} foldActionsBelow={0} />
    );
    resize(10);
    expect(screen.getByRole("button", { name: "Refresh" })).toBeVisible();
  });

  it("opens a Dropdown among its actions without closing the menu", async () => {
    const user = userEvent.setup();
    render(
      <ChartPanel
        title="Revenue"
        actions={
          <Dropdown
            label="Export"
            items={[{ label: "CSV", onClick: () => {} }]}
          />
        }
      />
    );
    resize(300);
    await user.click(screen.getByRole("button", { name: "More actions" }));

    await user.click(screen.getByRole("button", { name: "Export" }));

    expect(screen.getByRole("group", { name: "Panel actions" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Export" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
  });

  it("closes when an item of a Dropdown among its actions is chosen", async () => {
    const user = userEvent.setup();
    render(
      <ChartPanel
        title="Revenue"
        actions={
          <Dropdown
            label="Export"
            items={[{ label: "CSV", onClick: () => {} }]}
          />
        }
      />
    );
    resize(300);
    await user.click(screen.getByRole("button", { name: "More actions" }));
    await user.click(screen.getByRole("button", { name: "Export" }));

    await user.click(screen.getByRole("button", { name: "CSV" }));

    expect(screen.queryByRole("group", { name: "Panel actions" })).toBeNull();
  });

  it("puts focus back on its trigger when an action is taken", async () => {
    const user = userEvent.setup();
    render(<ChartPanel title="Revenue" actions={actions} />);
    resize(300);
    const more = screen.getByRole("button", { name: "More actions" });
    await user.click(more);

    await user.keyboard("{Enter}");

    expect(more).toHaveFocus();
  });

  it.each([
    ["Shift+Tab from the first action", "{Shift>}{Tab}{/Shift}", 1],
    ["Tab from the last action", "{Tab}", 2],
  ])("closes on %s, back on its trigger", async (_, keys, tabsToReach) => {
    const user = userEvent.setup();
    render(
      <>
        <ChartPanel title="Revenue" actions={actions} />
        <button type="button">Next on the page</button>
      </>
    );
    resize(300);
    const more = screen.getByRole("button", { name: "More actions" });
    await user.click(more);
    if (tabsToReach === 2) await user.tab();

    await user.keyboard(keys);

    expect(screen.queryByRole("group", { name: "Panel actions" })).toBeNull();
    expect(more).toHaveFocus();
  });

  it("keeps an action's state as it folds and unfolds", async () => {
    const user = userEvent.setup();
    const Counter = () => {
      const [n, setN] = useState(0);
      return (
        <button type="button" onClick={() => setN(n + 1)}>
          Count {n}
        </button>
      );
    };
    render(<ChartPanel title="Revenue" actions={<Counter />} />);
    resize(600);
    await user.click(screen.getByRole("button", { name: "Count 0" }));

    resize(300);
    await user.click(screen.getByRole("button", { name: "More actions" }));

    expect(screen.getByRole("button", { name: "Count 1" })).toBeVisible();
  });

  it("is a disclosure, not a menu button", () => {
    render(<ChartPanel title="Revenue" actions={actions} />);
    resize(300);

    const more = screen.getByRole("button", { name: "More actions" });
    expect(more).not.toHaveAttribute("aria-haspopup");
    expect(more).toHaveAttribute("aria-expanded", "false");
  });

  it("opens under its trigger's right edge, inside the scrollbar", async () => {
    const user = userEvent.setup();
    render(<ChartPanel title="Revenue" actions={actions} />);
    resize(300);
    const more = screen.getByRole("button", { name: "More actions" });
    vi.spyOn(more, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 860, y: 100, width: 40, height: 30 })
    );
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(
      1000
    );
    vi.stubGlobal("innerWidth", 1015);

    await user.click(more);

    expect(screen.getByRole("group", { name: "Panel actions" })).toHaveStyle({
      top: "134px",
      right: "100px",
    });
  });

  it("stays open to type in a field among its actions", async () => {
    const user = userEvent.setup();
    render(
      <ChartPanel
        title="Revenue"
        actions={<input type="search" aria-label="Filter" />}
      />
    );
    resize(300);
    await user.click(screen.getByRole("button", { name: "More actions" }));

    await user.click(screen.getByRole("searchbox", { name: "Filter" }));
    await user.keyboard("eu");

    expect(screen.getByRole("group", { name: "Panel actions" })).toBeVisible();
    expect(screen.getByRole("searchbox", { name: "Filter" })).toHaveValue("eu");
  });

  it("leaves focus where an action moved it", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ChartPanel
          title="Revenue"
          actions={
            <button
              type="button"
              onClick={() => screen.getByRole("textbox").focus()}
            >
              Rename
            </button>
          }
        />
        <input aria-label="Name" />
      </>
    );
    resize(300);
    await user.click(screen.getByRole("button", { name: "More actions" }));

    await user.click(screen.getByRole("button", { name: "Rename" }));

    expect(screen.queryByRole("group", { name: "Panel actions" })).toBeNull();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
  });

  it("puts focus back on its trigger when a scroll closes it", async () => {
    const user = userEvent.setup();
    render(<ChartPanel title="Revenue" actions={actions} />);
    resize(300);
    const more = screen.getByRole("button", { name: "More actions" });
    await user.click(more);

    fireEvent.scroll(window);

    expect(screen.queryByRole("group", { name: "Panel actions" })).toBeNull();
    expect(more).toHaveFocus();
  });

  it("skips an action out of the tab order when Tab leaves the last one", async () => {
    const user = userEvent.setup();
    render(
      <ChartPanel
        title="Revenue"
        actions={
          <>
            <button type="button">Refresh</button>
            <button type="button" tabIndex={-1}>
              Skipped
            </button>
          </>
        }
      />
    );
    resize(300);
    const more = screen.getByRole("button", { name: "More actions" });
    await user.click(more);

    await user.tab();

    expect(screen.queryByRole("group", { name: "Panel actions" })).toBeNull();
    expect(more).toHaveFocus();
  });

  it("keeps the loading spinner in the header when folded", () => {
    const { container } = render(
      <ChartPanel title="Revenue" actions={actions} loading>
        <p>the chart</p>
      </ChartPanel>
    );
    resize(300);

    expect(
      container.querySelector(".k-chart-panel-actions > .k-spinner")
    ).toBeInTheDocument();
  });
});
