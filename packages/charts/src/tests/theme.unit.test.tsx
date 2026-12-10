import { afterEach, describe, expect, it, vi } from "vitest";
import { UNREAD_THEME, useChartTheme } from "../theme.js";
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { ThemeProvider } from "@kosmeo-ui/react";

const FirstColour = () => <p>{useChartTheme().palette[0] || "unset"}</p>;

afterEach(() => {
  document.documentElement.removeAttribute("style");
});

describe("useChartTheme", () => {
  it("reads nothing while rendering on the server", () => {
    const read = vi.spyOn(window, "getComputedStyle");

    const html = renderToString(<FirstColour />);

    expect(read).not.toHaveBeenCalled();
    expect(html).toBe("<p>unset</p>");
  });

  it("is UNREAD_THEME until mounted", () => {
    const Unread = () => <p>{String(useChartTheme() === UNREAD_THEME)}</p>;

    expect(renderToString(<Unread />)).toBe("<p>true</p>");
  });

  it("reads the page's colours once mounted", () => {
    document.documentElement.style.setProperty("--k-chart-color-1", "#5470c6");

    render(<FirstColour />);

    expect(screen.getByText("#5470c6")).toBeVisible();
  });

  it("reads a ThemeProvider's colours on the first mount", () => {
    render(
      <ThemeProvider theme={{ light: { chartColor1: "#ff0000" } }}>
        <FirstColour />
      </ThemeProvider>
    );

    expect(screen.getByText("#ff0000")).toBeVisible();
  });

  it("reads them again when the ThemeProvider's theme changes", () => {
    const { rerender } = render(
      <ThemeProvider theme={{ light: { chartColor1: "#ff0000" } }}>
        <FirstColour />
      </ThemeProvider>
    );

    rerender(
      <ThemeProvider theme={{ light: { chartColor1: "#00ff00" } }}>
        <FirstColour />
      </ThemeProvider>
    );

    expect(screen.getByText("#00ff00")).toBeVisible();
  });
});
