"use client";

import Card from "../../layout/card/index.js";
import type { ReactNode } from "react";
import "./styles.css";

export type StatCardIconVariant =
  "primary" | "secondary" | "success" | "warning" | "danger";

/** A change in a stat's value, such as against the previous period. */
export interface StatCardChange {
  /** The change in percent, signed: `12.3` reads "+12.3%". Its sign picks the direction. */
  value: number;
  /** Text shown instead of the signed percentage. */
  label?: ReactNode;
  /** Whether a rise is good (green) — the default — or bad (red), as for costs or churn. */
  upIsGood?: boolean;
}

/** A change as shown, to one place, halves away from 0: its sign and tone follow this, so 0.04 is no change. */
const roundChange = (value: number) =>
  (Math.sign(value) * Math.round(Math.abs(value) * 10)) / 10 || 0;

/** The signed percentage a change reads as by default: "+12.3%", "-4.0%", "0.0%". */
const formatChange = (value: number) =>
  `${value > 0 ? "+" : value < 0 ? "-" : ""}${Math.abs(value).toFixed(1)}%`;

export interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  /** Optional leading icon rendered in a colored tile. */
  icon?: ReactNode;
  /** Background color for the icon tile. Defaults to "primary". */
  iconVariant?: StatCardIconVariant;
  /** Optional element rendered on the right (e.g., chevron). */
  trailing?: ReactNode;
  /** If provided, the card renders as an anchor and uses `href`. */
  href?: string;
  /** Click handler. Card receives hover styling when interactive. */
  onClick?: () => void;
  /** Compact preset: small uppercase label above large value, no icon/trailing. */
  compact?: boolean;
  /** A change shown under the value, green when good and red when bad. */
  change?: StatCardChange;
}

const Change = ({ value, label, upIsGood = true }: StatCardChange) => {
  // A label shows its own text, so the tone follows the value as given.
  const shown = label === undefined ? roundChange(value) : value;
  const tone = shown === 0 ? "flat" : shown > 0 === upIsGood ? "good" : "bad";
  return (
    <div className={`k-stat-card-change k-stat-card-change-${tone}`}>
      {label ?? formatChange(shown)}
    </div>
  );
};

const StatCard = ({
  label,
  value,
  icon,
  iconVariant = "primary",
  trailing,
  href,
  onClick,
  compact = false,
  change,
}: StatCardProps) => {
  const isInteractive = Boolean(href || onClick);
  const classes = [
    "k-stat-card",
    compact ? "k-stat-card-compact" : "k-stat-card-default",
    isInteractive ? "k-stat-card-interactive" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const changeNote = change && <Change {...change} />;
  const body = compact ? (
    <>
      <div className="k-stat-card-label">{label}</div>
      <div className="k-stat-card-value">{value}</div>
      {changeNote}
    </>
  ) : (
    <>
      {icon && (
        <div className={`k-stat-card-icon k-stat-card-icon-${iconVariant}`}>
          {icon}
        </div>
      )}
      <div className="k-stat-card-content">
        <div className="k-stat-card-value">{value}</div>
        <div className="k-stat-card-label">{label}</div>
        {changeNote}
      </div>
      {trailing && <div className="k-stat-card-trailing">{trailing}</div>}
    </>
  );

  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick}>
        <Card padding={compact ? "small" : "default"} hoverable>
          {body}
        </Card>
      </a>
    );
  }

  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        <Card padding={compact ? "small" : "default"} hoverable>
          {body}
        </Card>
      </button>
    );
  }

  return (
    <div className={classes}>
      <Card padding={compact ? "small" : "default"}>{body}</Card>
    </div>
  );
};

export default StatCard;
