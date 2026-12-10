import ChartPanel from "../../../components/chartPanel/index.js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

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
