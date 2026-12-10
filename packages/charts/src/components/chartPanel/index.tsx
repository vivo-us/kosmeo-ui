"use client";

import { Spinner } from "@kosmeo-ui/react";
import type { ReactNode } from "react";
import { useId } from "react";
import "./styles.css";

export interface ChartPanelProps {
  title: ReactNode;
  /** The title's heading level; default `h3`. */
  as?: "h2" | "h3" | "h4";
  /** Beside the title, cut short when space runs out: "Updated 10:42", a stale mark. */
  status?: ReactNode;
  /** At the header's right: refresh, edit or menu buttons. */
  actions?: ReactNode;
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
  loading = false,
  message,
  footer,
  children,
  className,
}: ChartPanelProps) => {
  const titleId = useId();
  const hasMessage = message !== undefined && message !== null;
  const hasContent = !hasMessage && children !== undefined && children !== null;
  return (
    <section
      className={["k-chart-panel", className].filter(Boolean).join(" ")}
      aria-labelledby={titleId}
      aria-busy={loading || undefined}
    >
      <header className="k-chart-panel-head">
        <Heading id={titleId} className="k-chart-panel-title">
          {title}
        </Heading>
        {status !== undefined && (
          <span className="k-chart-panel-status">{status}</span>
        )}
        {((loading && hasContent) || actions) && (
          <div className="k-chart-panel-actions">
            {loading && hasContent && <Spinner size="sm" />}
            {actions}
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
      {footer !== undefined && footer !== null && (
        <div className="k-chart-panel-footer">{footer}</div>
      )}
    </section>
  );
};

export default ChartPanel;
