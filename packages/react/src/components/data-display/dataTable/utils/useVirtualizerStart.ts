"use client";

import type { VirtualItem } from "@tanstack/react-virtual";
import { useEffect, useRef, type RefObject } from "react";

interface VirtualizerStartParams {
  virtualized: boolean;
  getItemKey: (index: number) => string | number;
  scrollParentRef?: RefObject<HTMLElement | null>;
  bodyRef: RefObject<HTMLTableSectionElement | null>;
}

/**
 * Options that start the virtualizer from what is on screen, for the render
 * that turns it on over rows already in `bodyRef`. By default it starts with an
 * empty viewport at the top of the list, so its first render drops every row,
 * and their state with them, and scrolls the container to the top.
 */
const useVirtualizerStart = (params: VirtualizerStartParams) => {
  const { virtualized, getItemKey, scrollParentRef, bodyRef } = params;

  // Set while every row is rendered: the key of each row now in the body.
  const renderedKey = useRef<((index: number) => string | number) | null>(null);

  useEffect(() => {
    renderedKey.current = virtualized ? null : getItemKey;
  });

  const scrollParent = scrollParentRef?.current;
  const keyOf = renderedKey.current;
  if (!virtualized || !keyOf || !scrollParent || !bodyRef.current) return {};

  let end = 0;
  const measurements = Array.from(
    bodyRef.current.rows,
    (row, index): VirtualItem => {
      const start = end;
      const size = row.offsetHeight;
      end += size;
      return { key: keyOf(index), index, start, end, size, lane: 0 };
    }
  );

  return {
    initialRect: {
      width: scrollParent.clientWidth,
      height: scrollParent.clientHeight,
    },
    initialOffset: scrollParent.scrollTop,
    initialMeasurementsCache: measurements,
  };
};

export default useVirtualizerStart;
