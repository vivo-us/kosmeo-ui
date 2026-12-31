"use client";

import { faChevronDown, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import type { FocusEvent, KeyboardEvent, ReactNode, RefObject } from "react";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import useFloatingPosition from "../../../hooks/useFloatingPosition.js";
import type { PropsWithSize, PropsWithVariant } from "../../types.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useOutsideClick from "../../../hooks/useOutsideClick.js";
import IconButton from "../../buttons/iconButton/index.js";
import Button from "../../buttons/button/index.js";
import { useLayoutEffect, useRef } from "react";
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

const supportsPopover = () =>
  typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

/**
 * A button and the panel it opens, for Dropdown and the filter menus. Not
 * exported: an app's menu is a Dropdown, whose rows the library draws.
 */
const DropdownPanel = (props: DropdownPanelProps) => {
  const { align = "left", renderCaret = true, isOpen, onOpenChange } = props;
  const menuRef = useRef<HTMLDivElement>(null);
  const ownTriggerRef = useRef<HTMLButtonElement>(null);
  const triggerRef = props.triggerRef ?? ownTriggerRef;
  const leavingByTab = useRef(false);

  const {
    anchorRef: containerRef,
    position,
    update,
  } = useFloatingPosition({
    isOpen: isOpen && supportsPopover(),
    floatingRef: menuRef,
    offset: 4,
    align,
    flip: true,
    clampViewport: true,
  });

  const close = useRef(() => {});
  close.current = () => onOpenChange(false);

  // Not in the markup: jsdom hides a popover but can't show it, which would
  // hide every menu from an app's tests.
  useLayoutEffect(() => {
    if (supportsPopover()) menuRef.current?.setAttribute("popover", "manual");
  }, []);

  // A popover is drawn over the whole page, so a table or Modal that scrolls
  // can't clip it, yet stays in place in the DOM for Tab, Escape and a focus
  // trap. Without support, the menu is positioned by its stylesheet alone.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const container = containerRef.current;
    if (!isOpen || !menu || !container || !supportsPopover()) return;
    // As wide as the trigger at least, and set before update() measures it.
    menu.style.minWidth = `${container.offsetWidth}px`;
    menu.showPopover();
    update();
    // Nothing clips the menu, so it would outlast a trigger scrolled away.
    let wasVisible = false;
    const observer = new IntersectionObserver((entries) => {
      const { isIntersecting } = entries[entries.length - 1];
      if (wasVisible && !isIntersecting) close.current();
      wasVisible = isIntersecting;
    });
    observer.observe(container);
    return () => {
      observer.disconnect();
      menu.hidePopover();
    };
  }, [isOpen, containerRef, update]);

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
      <div
        ref={menuRef}
        className={`k-dropdown-menu ${align} ${isOpen ? "open" : ""}`}
        style={
          position ? { top: position.top, left: position.left } : undefined
        }
      >
        {props.children}
      </div>
    </div>
  );
};

export default DropdownPanel;
