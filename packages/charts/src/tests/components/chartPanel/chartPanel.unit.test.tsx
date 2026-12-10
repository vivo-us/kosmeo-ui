import ChartPanel from "../../../components/chartPanel/index.js";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
