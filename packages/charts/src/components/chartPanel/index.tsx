"use client";

import ActionsMenu, { ActionsSlot, useActionsHost } from "./actionsMenu.js";
import { Children, useEffect, useId, useRef, useState } from "react";
import { Portal, Spinner } from "@kosmeo-ui/react";
import type { ReactNode, RefObject } from "react";
import "./styles.css";

/** Narrower than this by default, a panel's actions fold into a menu. */
export const FOLD_ACTIONS_BELOW = 480;

/** Whether a node renders nothing: the `false` of `{cond && <Chart />}`, "", or a list of them. */
const isEmpty = (node: ReactNode) =>
  Children.toArray(node).every((child) => child === "");

/** Whether the element is narrower than `below` pixels, as it is resized. */
const useNarrow = (ref: RefObject<HTMLElement | null>, below: number) => {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || below <= 0 || typeof ResizeObserver === "undefined") {
      setNarrow(false);
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      // A panel not laid out yet measures 0: its actions stay inline.
      if (width > 0) setNarrow(width < below);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, below]);
  return narrow;
};

export interface ChartPanelProps {
  title: ReactNode;
  /** The title's heading level; default `h3`. */
  as?: "h2" | "h3" | "h4";
  /** Beside the title, cut short when space runs out: "Updated 10:42", a stale mark. */
  status?: ReactNode;
  /** At the header's right: refresh, edit or menu buttons. */
  actions?: ReactNode;
  /**
   * Below this width in pixels the actions fold into a "More actions" menu,
   * so the title keeps its room; default 480, and 0 never folds.
   */
  foldActionsBelow?: number;
  /**
   * Shows a spinner: in the header while the panel has content to keep
   * showing, else in the body.
   */
  loading?: boolean;
  /** Shown in the body instead of its content: an error, or why there is nothing to draw. */
  message?: ReactNode;
  /** A note under the body: "Showing the first 1,000 rows." */
  footer?: ReactNode;
  /** The chart, table or stat. It fills the body, which takes the panel's height. */
  children?: ReactNode;
  /** Classes on the panel, to size or place it. */
  className?: string;
}

/**
 * A bordered panel for one chart on a dashboard: a header with its title,
 * status and actions over a body the chart fills, with its loading and
 * message states. It takes its parent's height, so a grid cell sizes it.
 */
const ChartPanel = ({
  title,
  as: Heading = "h3",
  status,
  actions,
  foldActionsBelow = FOLD_ACTIONS_BELOW,
  loading = false,
  message,
  footer,
  children,
  className,
}: ChartPanelProps) => {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const narrow = useNarrow(panelRef, foldActionsBelow);
  const actionsHost = useActionsHost();
  const hasMessage = !isEmpty(message);
  const hasContent = !hasMessage && !isEmpty(children);
  const hasActions = !isEmpty(actions);
  // A message replaces the content, so a reload under it shows in the header too.
  const headerSpinner = loading && (hasContent || hasMessage);
  return (
    <section
      ref={panelRef}
      className={["k-chart-panel", className].filter(Boolean).join(" ")}
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
    >
      <header className="k-chart-panel-head">
        <Heading id={titleId} className="k-chart-panel-title">
          {title}
        </Heading>
        {!isEmpty(status) && (
          <span className="k-chart-panel-status">{status}</span>
        )}
        {(headerSpinner || hasActions) && (
          <div className="k-chart-panel-actions">
            {headerSpinner && <Spinner size="sm" />}
            {hasActions &&
              (actionsHost === null ? (
                actions
              ) : narrow ? (
                <ActionsMenu host={actionsHost} />
              ) : (
                <ActionsSlot host={actionsHost} />
              ))}
            {hasActions && actionsHost && (
              <Portal target={actionsHost}>{actions}</Portal>
            )}
          </div>
        )}
      </header>
      <div className="k-chart-panel-body">
        {hasMessage ? (
          <div className="k-chart-panel-message">{message}</div>
        ) : hasContent ? (
          children
        ) : loading ? (
          <div className="k-chart-panel-loading">
            <Spinner size="sm" />
          </div>
        ) : null}
      </div>
      {!isEmpty(footer) && <div className="k-chart-panel-footer">{footer}</div>}
    </section>
  );
};

export default ChartPanel;
