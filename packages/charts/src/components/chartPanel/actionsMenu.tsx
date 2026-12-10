"use client";

import type { CSSProperties } from "react";
import { Portal } from "@kosmeo-ui/react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const FOCUSABLE = [
  "button:not([disabled])",
  "[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]",
]
  .map((selector) => `${selector}:not([tabindex="-1"])`)
  .join(", ");

// A click on these is not an action taken: a field is clicked to type in or
// choose from, and a control with aria-expanded (Dropdown's trigger) opens
// something of its own.
const STAYS_OPEN =
  "input, select, textarea, label, [contenteditable], [aria-expanded]";

// visibilityProperty was checkVisibilityCSS before Chrome 121, and Safari
// before 17.4 has no checkVisibility.
const isVisible = (el: HTMLElement) =>
  el.checkVisibility
    ? el.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true })
    : getComputedStyle(el).visibility !== "hidden";

const subscribeNever = () => () => {};

/**
 * The element a panel's actions render into (with `Portal`) for its whole
 * life, moved between the header and the menu by `ActionsSlot`, so folding
 * never remounts them and loses their state. Null while the server renders
 * and the page hydrates: the actions render in place until then.
 */
export const useActionsHost = (): HTMLElement | null => {
  const client = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
  const [host] = useState(() => {
    if (typeof document === "undefined") return null;
    const el = document.createElement("div");
    el.className = "k-chart-panel-action-list";
    return el;
  });
  return client ? host : null;
};

/** Puts `host` in the document where this renders. */
export const ActionsSlot = ({ host }: { host: HTMLElement }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    ref.current?.append(host);
  }, [host]);
  return <div ref={ref} className="k-chart-panel-action-slot" />;
};

/**
 * A narrow panel's actions behind one "More actions" button. The popover is
 * in a portal, as the panel clips what overflows it, and stays mounted while
 * closed: a dialog an action opened outlives the menu closing behind it.
 */
const ActionsMenu = ({ host }: { host: HTMLElement }) => {
  const [position, setPosition] = useState<CSSProperties | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const open = position !== null;

  const toggle = () => {
    if (open) return setPosition(null);
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({
      top: rect.bottom + 4,
      // clientWidth, not innerWidth: a fixed box's `right` starts inside the scrollbar.
      right: Math.max(document.documentElement.clientWidth - rect.right, 0),
    });
  };

  useEffect(() => {
    const popover = popoverRef.current;
    if (!open || !popover) return;
    // Visible only: a closed Dropdown's items are in the popover too.
    const focusables = () =>
      Array.from(popover.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        isVisible
      );
    // Keyboard users land on the first action, as the portal puts the
    // popover at the end of the page, away from the trigger.
    focusables()[0]?.focus();

    const close = () => setPosition(null);
    const closeToTrigger = () => {
      close();
      triggerRef.current?.focus();
    };
    // Focus left in the popover would fall to <body> as it hides; focus an
    // action moved (to a dialog it opened) stays where it went.
    const closeFromWithin = (orBody: boolean) => {
      const active = document.activeElement;
      if (
        popover.contains(active) ||
        (orBody && (active === null || active === document.body))
      )
        triggerRef.current?.focus({ preventScroll: true });
      close();
    };
    const closeOnMove = () => closeFromWithin(false);
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !popover.contains(target))
        close();
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeToTrigger();
    };
    // Native, not onClick: the actions render through `host`, so React
    // bubbles their events up the panel, not through the popover.
    const onClick = (e: MouseEvent) => {
      const control = (e.target as Element).closest(STAYS_OPEN);
      if (control && popover.contains(control)) return;
      // Or body: Safari doesn't focus a button it clicks.
      closeFromWithin(true);
    };
    // The portal puts the popover at the end of the page: Tab past either
    // end would leave the panel, so it closes the menu, back on its trigger.
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const all = focusables();
      if (document.activeElement !== (e.shiftKey ? all[0] : all.at(-1))) return;
      e.preventDefault();
      closeToTrigger();
    };
    // Placed once, beside the trigger: it closes rather than drift from it.
    window.addEventListener("resize", closeOnMove);
    window.addEventListener("scroll", closeOnMove, true);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onEscape);
    popover.addEventListener("click", onClick);
    popover.addEventListener("keydown", onTab);
    return () => {
      window.removeEventListener("resize", closeOnMove);
      window.removeEventListener("scroll", closeOnMove, true);
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onEscape);
      popover.removeEventListener("click", onClick);
      popover.removeEventListener("keydown", onTab);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="k-chart-panel-more"
        aria-label="More actions"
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
        >
          <ActionsSlot host={host} />
        </div>
      </Portal>
    </>
  );
};

export default ActionsMenu;
