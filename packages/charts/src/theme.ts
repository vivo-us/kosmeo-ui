"use client";

import { useEffect, useState } from "react";

/** How many chart colours the theme has: `--k-chart-color-1` to `-9`. */
export const CHART_COLORS = 9;

/** The colours a chart is drawn with, read from @kosmeo-ui/react's theme tokens. */
export interface ChartTheme {
  /** Series colours in the order series take them; empty where a token is unset. */
  palette: string[];
  text: string;
  textSecondary: string;
  border: string;
  background: string;
}

/** The chart theme as the page's CSS variables hold it now. */
export function readChartTheme(): ChartTheme {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(name).trim();
  return {
    palette: Array.from({ length: CHART_COLORS }, (_, i) =>
      read(`--k-chart-color-${i + 1}`)
    ),
    text: read("--k-text-color"),
    textSecondary: read("--k-text-color-secondary"),
    border: read("--k-border-color"),
    background: read("--k-background-color"),
  };
}

/**
 * The chart theme, read again when the page switches between light and dark
 * (`data-theme` on `<html>`, or the system preference an app may follow).
 */
export function useChartTheme(): ChartTheme {
  const [theme, setTheme] = useState(readChartTheme);
  useEffect(() => {
    const update = () => setTheme(readChartTheme());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    media?.addEventListener?.("change", update);
    return () => {
      observer.disconnect();
      media?.removeEventListener?.("change", update);
    };
  }, []);
  return theme;
}
