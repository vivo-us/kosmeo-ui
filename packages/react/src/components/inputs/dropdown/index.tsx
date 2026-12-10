"use client";

import { faCaretDown, faCaretUp } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { PropsWithSize, PropsWithVariant } from "../../types.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import useOutsideClick from "../../../hooks/useOutsideClick.js";
import IconButton from "../../buttons/iconButton/index.js";
import Button from "../../buttons/button/index.js";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import "./styles.css";

export interface DropdownProps extends PropsWithSize, PropsWithVariant {
  children: ReactNode;
  label?: ReactNode;
  icon?: IconDefinition;
  align?: "left" | "right";
  renderCaret?: boolean;
  /** Controlled mode: whether the dropdown is open */
  isOpen?: boolean;
  /** Controlled mode: callback when open state changes */
  onOpenChange?: (isOpen: boolean) => void;
  /** Accessible name for the trigger. Required when it shows only an `icon`. */
  "aria-label"?: string;
}

const Dropdown = (props: DropdownProps) => {
  const { align = "left", renderCaret = true } = props;

  const [internalIsOpen, setInternalIsOpen] = useState(false);

  const isControlled = props.isOpen !== undefined;
  const isOpen = isControlled ? props.isOpen : internalIsOpen;

  const setIsOpen = (open: boolean) => {
    if (isControlled) props.onOpenChange?.(open);
    else setInternalIsOpen(open);
  };

  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleTriggerClick = () => {
    setIsOpen(!isOpen);
  };

  useOutsideClick([dropdownRef], () => setIsOpen(false), isOpen);

  const label = (
    <div className="k-dropdown-label-container">
      {props.label}
      {renderCaret && (
        <FontAwesomeIcon icon={isOpen ? faCaretUp : faCaretDown} />
      )}
    </div>
  );

  return (
    <div ref={dropdownRef} className={`k-dropdown-container`}>
      {props.icon ? (
        <IconButton
          size={props.size}
          variant={props.variant}
          icon={props.icon}
          onClick={handleTriggerClick}
          aria-label={props["aria-label"]}
          aria-expanded={isOpen}
        >
          {props.label && label}
        </IconButton>
      ) : (
        <Button
          size={props.size}
          variant={props.variant}
          onClick={handleTriggerClick}
          aria-label={props["aria-label"]}
          aria-expanded={isOpen}
        >
          {props.label && label}
        </Button>
      )}

      <div className={`k-dropdown-menu ${align} ${isOpen ? "open" : ""}`}>
        {props.children}
      </div>
    </div>
  );
};

export default Dropdown;
