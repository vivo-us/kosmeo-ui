"use client";

import { faChevronDown, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import type { FocusEvent, KeyboardEvent, ReactNode, RefObject } from "react";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { PropsWithSize, PropsWithVariant } from "../../types.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useOutsideClick from "../../../hooks/useOutsideClick.js";
import IconButton from "../../buttons/iconButton/index.js";
import Button from "../../buttons/button/index.js";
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
  const ownTriggerRef = useRef<HTMLButtonElement>(null);
  const triggerRef = props.triggerRef ?? ownTriggerRef;
  const leavingByTab = useRef(false);

  useOutsideClick([containerRef], () => onOpenChange(false), isOpen);

  const handleKeyDown = (e: KeyboardEvent) => {
    leavingByTab.current = e.key === "Tab";
    if (e.key !== "Escape" || !isOpen) return;
    // Keeps the press from also closing a Modal around the menu.
    e.stopPropagation();
    triggerRef.current?.focus();
    onOpenChange(false);
  };

  const handleBlur = (e: FocusEvent) => {
    // Only Tab: a click on the panel's own text can also move focus out, to a
    // focusable ancestor such as a Modal.
    const byTab = leavingByTab.current;
    leavingByTab.current = false;
    if (!isOpen || !byTab || !e.relatedTarget) return;
    if (!e.currentTarget.contains(e.relatedTarget)) onOpenChange(false);
  };

  const handleTriggerClick = () => {
    // Safari doesn't focus a clicked button, and Escape is only heard inside.
    triggerRef.current?.focus();
    onOpenChange(!isOpen);
  };

  const trigger = {
    ref: triggerRef,
    size: props.size,
    variant: props.variant,
    onClick: handleTriggerClick,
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
    <div
      ref={containerRef}
      className="k-dropdown-container"
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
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
