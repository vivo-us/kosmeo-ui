"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import "./styles.css";

/**
 * Holds a table, and scrolls sideways while the table is wider than it. Only
 * then, since a scrolling box also clips what opens over the table's edges.
 */
const TableScrollArea = ({ children }: { children: ReactNode }) => {
  const areaRef = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const area = areaRef.current;
    const table = area?.querySelector("table");
    if (!area || !table || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      setScrolls(table.offsetWidth > area.clientWidth)
    );
    observer.observe(area);
    observer.observe(table);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={areaRef}
      className={`k-table-scroll-area${scrolls ? " k-table-scroll-area-active" : ""}`}
      // Focusable, so the arrow keys can scroll it.
      {...(scrolls && {
        role: "region",
        "aria-label": "Scrollable table",
        tabIndex: 0,
      })}
    >
      {children}
    </div>
  );
};

export default TableScrollArea;
