"use client";

import type { Size } from "../../types.js";
import "./styles.css";

export type SkeletonShape = "text" | "circle" | "block";
export type SkeletonWidth = Size | "full";

export interface SkeletonProps {
  /**
   * What it stands in for: "text" takes the font size and line height around
   * it, "circle" an avatar or icon, "block" an image, chart or card body.
   * Defaults to "text"
   */
  shape?: SkeletonShape;
  /** Lines of text, the last one shorter. Only with shape="text". Defaults to 1 */
  lines?: number;
  /** Share of the parent's width: a quarter, half, three quarters or all of it. Not for circles. Defaults to "full" */
  width?: SkeletonWidth;
  /**
   * A circle's diameter (defaults to "md") or a block's height. A block
   * without a size fills its parent's height.
   */
  size?: Size;
  /**
   * Read out by screen readers, for which the shapes themselves are silent:
   * "Loading customers". Set it on one skeleton per loading area.
   */
  label?: string;
}

const Skeleton = ({
  shape = "text",
  lines = 1,
  width = "full",
  size,
  label,
}: SkeletonProps) => {
  const shapeSize = shape === "circle" ? (size ?? "md") : size;
  const classes = [
    "k-skeleton",
    `k-skeleton-${shape}`,
    shape !== "circle" && `k-skeleton-width-${width}`,
    shape !== "text" && shapeSize && `k-skeleton-${shape}-${shapeSize}`,
  ]
    .filter(Boolean)
    .join(" ");

  // Spans, so it can stand inside a heading or paragraph.
  return (
    <span className={classes}>
      {label && (
        <span className="k-sr-only" role="status">
          {label}
        </span>
      )}
      {shape === "text" &&
        Array.from({ length: lines }, (_, i) => (
          <span key={i} className="k-skeleton-line" />
        ))}
    </span>
  );
};

export default Skeleton;
