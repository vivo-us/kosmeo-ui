"use client";

import BorderedSection from "../borderedSection/index.js";
import type { ReactNode } from "react";
import Col from "../col/index.js";
import { useId } from "react";
import "./styles.css";

export interface SettingsGroupProps {
  title: ReactNode;
  /** What the settings are for, under the title. */
  description?: ReactNode;
  /** Heading element for the title, to fit the page's heading outline. Defaults to `h3`. Looks the same at every level. */
  as?: "h2" | "h3" | "h4";
  /** The fields, one under another. */
  children: ReactNode;
}

/**
 * One group of fields on a settings page: its title and description in a
 * narrow column, beside the fields in a wider one. The columns stack when the
 * group is too narrow for both.
 */
const SettingsGroup = ({
  title,
  description,
  as: Heading = "h3",
  children,
}: SettingsGroupProps) => {
  const titleId = useId();

  return (
    <section className="k-settings-group" aria-labelledby={titleId}>
      <div className="k-settings-group-intro">
        <Heading id={titleId} className="k-settings-group-title">
          {title}
        </Heading>
        {description && (
          <div className="k-settings-group-description">{description}</div>
        )}
      </div>
      <div className="k-settings-group-fields">
        <BorderedSection>
          <Col>{children}</Col>
        </BorderedSection>
      </div>
    </section>
  );
};

export default SettingsGroup;
