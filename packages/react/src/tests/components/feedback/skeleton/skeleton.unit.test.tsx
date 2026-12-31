import type { SkeletonProps } from "../../../../components/feedback/skeleton/index.js";
import Skeleton from "../../../../components/feedback/skeleton/index.js";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

// The root has no role or text of its own, so it is reachable only from its label.
const renderWithLabel = (props: SkeletonProps) => {
  render(<Skeleton label="Loading customers" {...props} />);
  const label = screen.getByRole("status");
  const root = label.parentElement as HTMLElement;
  return { root, lines: [...root.children].filter((c) => c !== label) };
};

describe("Skeleton", () => {
  it("announces its label", () => {
    render(<Skeleton label="Loading customers" />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading customers");
  });

  it("announces nothing without a label", () => {
    render(<Skeleton />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it.each<[string, SkeletonProps, string]>([
    ["the defaults", {}, "k-skeleton k-skeleton-text k-skeleton-width-full"],
    [
      "a text width, ignoring size",
      { width: "sm", size: "lg" },
      "k-skeleton k-skeleton-text k-skeleton-width-sm",
    ],
    [
      "a circle's default size",
      { shape: "circle" },
      "k-skeleton k-skeleton-circle k-skeleton-circle-md",
    ],
    [
      "a circle's size, ignoring width",
      { shape: "circle", size: "lg", width: "sm" },
      "k-skeleton k-skeleton-circle k-skeleton-circle-lg",
    ],
    [
      "a block that fills its parent",
      { shape: "block" },
      "k-skeleton k-skeleton-block k-skeleton-width-full",
    ],
    [
      "a block's size and width",
      { shape: "block", size: "sm", width: "md" },
      "k-skeleton k-skeleton-block k-skeleton-width-md k-skeleton-block-sm",
    ],
  ])("maps %s to classes", (_, props, classes) => {
    const { root } = renderWithLabel(props);

    expect(root).toHaveClass(classes, { exact: true });
  });

  it.each<[string, SkeletonProps, number]>([
    ["one line of text by default", {}, 1],
    ["as many lines of text as asked", { lines: 3 }, 3],
    ["no lines in a circle", { shape: "circle", lines: 3 }, 0],
    ["no lines in a block", { shape: "block", lines: 3 }, 0],
  ])("draws %s", (_, props, count) => {
    const { lines } = renderWithLabel(props);

    expect(lines).toHaveLength(count);
  });

  // React logs an error, which fails the test, for a block element in a <p>.
  it("is valid inside a paragraph", () => {
    render(
      <p>
        <Skeleton label="Loading summary" lines={2} />
      </p>
    );

    expect(screen.getByRole("status")).toBeVisible();
  });
});
