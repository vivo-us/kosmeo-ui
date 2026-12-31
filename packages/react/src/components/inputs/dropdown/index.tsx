"use client";

import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { DropdownTriggerProps } from "../dropdownPanel/index.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import DropdownPanel from "../dropdownPanel/index.js";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import "./styles.css";

export interface DropdownItem {
  label: ReactNode;
  /** Called when the item is chosen, once the menu has closed. */
  onClick: () => void;
  icon?: IconDefinition;
  /** `danger` marks an action that deletes or can't be undone. */
  variant?: "danger";
  disabled?: boolean;
}

export interface DropdownProps extends DropdownTriggerProps {
  /** The menu's actions, top to bottom. To pick a value, use `Select`. */
  items: DropdownItem[];
  /** Controlled mode: whether the dropdown is open */
  isOpen?: boolean;
  /** Controlled mode: callback when open state changes */
  onOpenChange?: (isOpen: boolean) => void;
}

/** A button that opens a menu of actions. */
const Dropdown = ({
  items,
  isOpen: controlledIsOpen,
  onOpenChange,
  ...trigger
}: DropdownProps) => {
  const { size = "md" } = trigger;
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

  const setIsOpen = (open: boolean) => {
    if (isControlled) onOpenChange?.(open);
    else setInternalIsOpen(open);
  };

  const handleChoose = (item: DropdownItem) => {
    setIsOpen(false);
    // The item hides with the menu, which would drop focus to <body>. Moved
    // first, so a Modal the item opens hands focus back to the trigger.
    triggerRef.current?.focus();
    item.onClick();
  };

  return (
    <DropdownPanel
      {...trigger}
      triggerRef={triggerRef}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
    >
      {items.map((item, index) => (
        <button
          key={index}
          type="button"
          disabled={item.disabled}
          className={[
            "k-dropdown-item",
            `k-dropdown-item-${size}`,
            item.variant && `k-dropdown-item-${item.variant}`,
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={() => handleChoose(item)}
        >
          {item.icon && <FontAwesomeIcon icon={item.icon} fixedWidth />}
          {item.label}
        </button>
      ))}
    </DropdownPanel>
  );
};

export default Dropdown;
