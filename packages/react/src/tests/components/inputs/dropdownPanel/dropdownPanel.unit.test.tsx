import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Dropdown from "../../../../components/inputs/dropdown/index.js";
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

// jsdom has neither popovers nor IntersectionObserver.
const showPopover = vi.fn();
const hidePopover = vi.fn();
let report: (isIntersecting: boolean) => void;

const trigger = () => screen.getByRole("button", { name: "Actions" });
const menu = () => screen.getByText("Edit").closest(".k-dropdown-menu");

const renderOpen = async () => {
  const user = userEvent.setup();
  render(
    <Dropdown label="Actions" items={[{ label: "Edit", onClick: () => {} }]} />
  );
  await user.click(trigger());
  return user;
};

beforeEach(() => {
  Object.assign(HTMLElement.prototype, { showPopover, hidePopover });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (entries: object[]) => void) {
        report = (isIntersecting) => act(() => callback([{ isIntersecting }]));
      }
      observe() {}
      disconnect() {}
    }
  );
});
afterEach(() => {
  // Unmounting hides an open popover, so it goes before the stubs do.
  cleanup();
  Reflect.deleteProperty(HTMLElement.prototype, "showPopover");
  Reflect.deleteProperty(HTMLElement.prototype, "hidePopover");
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("a dropdown's menu where popovers are supported", () => {
  it("opens as a popover, which no container can clip", async () => {
    await renderOpen();

    expect(menu()).toHaveAttribute("popover", "manual");
    expect(showPopover).toHaveBeenCalledOnce();
  });

  it("hides the popover when it closes", async () => {
    const user = await renderOpen();

    await user.click(trigger());

    expect(hidePopover).toHaveBeenCalledOnce();
  });

  it("closes when its trigger scrolls out of view", async () => {
    await renderOpen();
    report(true);

    report(false);

    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("stays open when its trigger was never in view", async () => {
    await renderOpen();

    report(false);

    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });
});

describe("a dropdown's menu without popover support", () => {
  it("is not marked as one, which would hide it for good", async () => {
    Reflect.deleteProperty(HTMLElement.prototype, "showPopover");

    await renderOpen();

    expect(menu()).not.toHaveAttribute("popover");
    expect(menu()).toHaveClass("open");
  });
});
