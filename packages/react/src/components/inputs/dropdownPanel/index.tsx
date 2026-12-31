"use client";

import { faChevronDown, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { PropsWithSize, PropsWithVariant } from "../../types.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useOutsideClick from "../../../hooks/useOutsideClick.js";
import IconButton from "../../buttons/iconButton/index.js";
import Button from "../../buttons/button/index.js";
import type { ReactNode, RefObject } from "react";
import { useRef } from "react";
import "./styles.css";

export interface DropdownTriggerProps extends PropsWithSize, PropsWithVariant {
  label?: ReactNode;
  icon?: IconDefinition;
  /** Which edge of the trigger the menu lines up with. Defaults to `left`. */
  align?: "left" | "right";
  /** Whether the trigger shows an arrow. Defaults to true. */
  renderCaret?: boolean;
  /** Accessible name for the trigger. Required when it shows only an `icon`. */
  "aria-label"?: string;
}

interface DropdownPanelProps extends DropdownTriggerProps {
  children: ReactNode;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  triggerRef?: RefObject<HTMLButtonElement | null>;
}

/**
 * A button and the panel it opens, for Dropdown and the filter menus. Not
 * exported: an app's menu is a Dropdown, whose rows the library draws.
 */
const DropdownPanel = (props: DropdownPanelProps) => {
  const { align = "left", renderCaret = true, isOpen, onOpenChange } = props;
  const containerRef = useRef<HTMLDivElement>(null);

  useOutsideClick([containerRef], () => onOpenChange(false), isOpen);

  const trigger = {
    ref: props.triggerRef,
    size: props.size,
    variant: props.variant,
    onClick: () => onOpenChange(!isOpen),
    "aria-label": props["aria-label"],
    "aria-expanded": isOpen,
  };
  const label = props.label && (
    <div className="k-dropdown-label-container">
      {props.label}
      {renderCaret && (
        <FontAwesomeIcon
          icon={isOpen ? faChevronUp : faChevronDown}
          size="sm"
        />
      )}
    </div>
  );

  return (
    <div ref={containerRef} className="k-dropdown-container">
      {props.icon ? (
        <IconButton {...trigger} icon={props.icon}>
          {label}
        </IconButton>
      ) : (
        <Button {...trigger}>{label}</Button>
      )}
      <div className={`k-dropdown-menu ${align} ${isOpen ? "open" : ""}`}>
        {props.children}
      </div>
    </div>
  );
};

export default DropdownPanel;
