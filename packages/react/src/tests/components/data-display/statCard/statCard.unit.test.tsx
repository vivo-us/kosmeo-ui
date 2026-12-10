import type { StatCardProps } from "../../../../components/data-display/statCard/index.js";
import StatCard from "../../../../components/data-display/statCard/index.js";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "fs";
import { resolve } from "path";

const icon = <span>★</span>;

describe("StatCard", () => {
  it("shows the value and label", () => {
    render(<StatCard label="Orders" value={42} />);

    expect(screen.getByText("42")).toBeVisible();
    expect(screen.getByText("Orders")).toBeVisible();
  });

  it("is neither a link nor a button without href or onClick", () => {
    render(<StatCard label="Orders" value={42} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders a link to href, named by its value and label", () => {
    render(<StatCard label="Orders" value={42} href="/orders" />);

    expect(screen.getByRole("link", { name: "42 Orders" })).toHaveAttribute(
      "href",
      "/orders"
    );
  });

  it("renders a button when only onClick is set", () => {
    render(<StatCard label="Orders" value={42} onClick={() => {}} />);

    expect(screen.getByRole("button", { name: "42 Orders" })).toBeVisible();
  });

  it("calls onClick when the button is clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<StatCard label="Orders" value={42} onClick={onClick} />);

    await user.click(screen.getByRole("button", { name: "42 Orders" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("calls onClick when the link is clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <StatCard label="Orders" value={42} href="#orders" onClick={onClick} />
    );

    await user.click(screen.getByRole("link", { name: "42 Orders" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  // Compact puts the label above the value, so it reads first in the name.
  it.each<[string, Partial<StatCardProps>, string, string]>([
    [
      "the default layout",
      {},
      "42 Orders",
      "k-stat-card k-stat-card-default k-stat-card-interactive",
    ],
    [
      "the compact layout",
      { compact: true },
      "Orders 42",
      "k-stat-card k-stat-card-compact k-stat-card-interactive",
    ],
  ])("maps %s to classes", (_, props, name, classes) => {
    render(<StatCard label="Orders" value={42} href="/orders" {...props} />);

    expect(screen.getByRole("link", { name })).toHaveClass(classes, {
      exact: true,
    });
  });

  // The icon tile is a role-less div whose classes are the iconVariant contract.
  it.each<[StatCardProps["iconVariant"], string]>([
    [undefined, "k-stat-card-icon k-stat-card-icon-primary"],
    ["danger", "k-stat-card-icon k-stat-card-icon-danger"],
  ])("colours the icon tile for iconVariant %s", (iconVariant, classes) => {
    render(
      <StatCard
        label="Orders"
        value={42}
        icon={icon}
        iconVariant={iconVariant}
      />
    );

    expect(screen.getByText("★").parentElement).toHaveClass(classes, {
      exact: true,
    });
  });

  it("renders the trailing element", () => {
    render(<StatCard label="Orders" value={42} trailing="›" />);

    expect(screen.getByText("›")).toBeVisible();
  });

  it.each<[string, Partial<StatCardProps>, string]>([
    ["icon", { icon }, "★"],
    ["trailing element", { trailing: "›" }, "›"],
  ])("leaves out the %s when compact", (_, props, text) => {
    render(<StatCard label="Orders" value={42} compact {...props} />);

    expect(screen.queryByText(text)).not.toBeInTheDocument();
  });
});

describe("StatCard change", () => {
  it.each<[string, number, boolean | undefined, string, string]>([
    ["a rise", 12.34, undefined, "+12.3%", "k-stat-card-change-good"],
    ["a fall", -4, undefined, "-4.0%", "k-stat-card-change-bad"],
    ["no change", 0, undefined, "0.0%", "k-stat-card-change-flat"],
    ["a rise where up is bad", 2, false, "+2.0%", "k-stat-card-change-bad"],
    ["a fall where up is bad", -2, false, "-2.0%", "k-stat-card-change-good"],
    [
      "a rise that rounds to none",
      0.04,
      undefined,
      "0.0%",
      "k-stat-card-change-flat",
    ],
    [
      "a fall that rounds to none",
      -0.04,
      undefined,
      "0.0%",
      "k-stat-card-change-flat",
    ],
    [
      "a fall that rounds to none where up is bad",
      -0.04,
      false,
      "0.0%",
      "k-stat-card-change-flat",
    ],
    [
      "a rise that rounds up",
      0.05,
      undefined,
      "+0.1%",
      "k-stat-card-change-good",
    ],
    [
      "a fall that rounds down",
      -0.06,
      undefined,
      "-0.1%",
      "k-stat-card-change-bad",
    ],
    ["a half rise", 0.25, undefined, "+0.3%", "k-stat-card-change-good"],
    ["a half fall", -0.25, undefined, "-0.3%", "k-stat-card-change-bad"],
    [
      "a fall of half a tenth",
      -0.05,
      undefined,
      "-0.1%",
      "k-stat-card-change-bad",
    ],
  ])(
    "shows %s as a signed percentage, toned",
    (_, value, upIsGood, text, tone) => {
      render(
        <StatCard label="Orders" value={42} change={{ value, upIsGood }} />
      );

      expect(screen.getByText(text)).toHaveClass("k-stat-card-change", tone);
    }
  );

  it("shows its label instead of the percentage", () => {
    render(
      <StatCard
        label="Orders"
        value={42}
        change={{ value: 3, label: "+3 since Monday" }}
      />
    );

    expect(screen.getByText("+3 since Monday")).toHaveClass(
      "k-stat-card-change-good"
    );
  });

  it("tones a labelled change by its value, unrounded", () => {
    render(
      <StatCard
        label="Yield"
        value="4.1%"
        change={{ value: 0.04, label: "+4 bps" }}
      />
    );

    expect(screen.getByText("+4 bps")).toHaveClass("k-stat-card-change-good");
  });

  it("shows the change in the compact layout too", () => {
    render(
      <StatCard label="Orders" value={42} compact change={{ value: 1 }} />
    );

    expect(screen.getByText("+1.0%")).toBeVisible();
  });

  it("shows no change without one", () => {
    const { container } = render(<StatCard label="Orders" value={42} />);

    expect(
      container.querySelector(".k-stat-card-change")
    ).not.toBeInTheDocument();
  });
});

describe("StatCard change colour", () => {
  const read = (path: string) =>
    readFileSync(resolve(import.meta.dirname, "../../../../", path), "utf8");
  const styles = read("styles.css");
  // The token StatCard's stylesheet colours a good change with.
  const goodChange = read("components/data-display/statCard/styles.css").match(
    /\.k-stat-card-change-good\s*\{\s*color:\s*var\(--k-([a-z0-9-]+)\)/
  )![1];
  /** A token's value in the stylesheet block that opens with `selector`. */
  const token = (selector: string, name: string) => {
    const block = styles.slice(styles.indexOf(`${selector} {`));
    return block.match(new RegExp(`--k-${name}:\\s*(#[0-9a-f]{6})`, "i"))![1];
  };
  // WCAG 2's contrast ratio of two #rrggbb colours.
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  it.each([
    [":root", "background-color"],
    [":root", "background-color-dark"],
    ['[data-theme="dark"]', "background-color"],
    ['[data-theme="dark"]', "background-color-dark"],
  ])(
    "reads a good change at 4.5:1 or more in %s on %s",
    (selector, background) => {
      expect(
        contrast(token(selector, goodChange), token(selector, background))
      ).toBeGreaterThanOrEqual(4.5);
    }
  );
});
