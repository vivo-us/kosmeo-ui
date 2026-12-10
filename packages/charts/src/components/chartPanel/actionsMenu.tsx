"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Portal } from "@kosmeo-ui/react";

interface ActionsMenuProps {
  /** The panel's actions, shown in a row under the trigger. */
  children: ReactNode;
}

/**
 * A narrow panel's actions behind one "More actions" button. The popover is
 * in a portal, as the panel clips what overflows it, and stays mounted while
 * closed: a dialog an action opened outlives the menu closing behind it.
 */
const ActionsMenu = ({ children }: ActionsMenuProps) => {
  const [position, setPosition] = useState<CSSProperties | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const open = position !== null;
  const close = () => setPosition(null);

  const toggle = () => {
    if (open) return close();
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({
      top: rect.bottom + 4,
      right: Math.max(window.innerWidth - rect.right, 0),
    });
  };

  useEffect(() => {
    if (!open) return;
    // Keyboard users land on the first action, as the portal puts the
    // popover at the end of the page, away from the trigger.
    popoverRef.current
      ?.querySelector<HTMLElement>("button, a[href], input, select, [tabindex]")
      ?.focus();
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      )
        close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    };
    // Placed once, beside the trigger: it closes rather than drift from it.
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="k-chart-panel-more"
        aria-label="More actions"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={popoverId}
        onClick={toggle}
      >
        <svg viewBox="0 0 16 4" aria-hidden="true" focusable="false">
          <circle cx="2" cy="2" r="1.6" />
          <circle cx="8" cy="2" r="1.6" />
          <circle cx="14" cy="2" r="1.6" />
        </svg>
      </button>
      <Portal>
        <div
          ref={popoverRef}
          id={popoverId}
          role="group"
          aria-label="Panel actions"
          className="k-chart-panel-actions-popover"
          // Measured from the trigger when it opens.
          style={position ?? undefined}
          hidden={!open}
          // Any action taken closes the menu.
          onClick={close}
        >
          {children}
        </div>
      </Portal>
    </>
  );
};

export default ActionsMenu;
