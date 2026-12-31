import { faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import Dropdown from "../../../../components/inputs/dropdown/index.js";
import Modal from "../../../../components/overlays/modal/index.js";
import { userEvent } from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useState } from "react";

const items = [{ label: "Edit", onClick: () => {} }];

const trigger = (name = "Actions") => screen.getByRole("button", { name });
const item = () => screen.getByRole("button", { name: "Edit" });
/**
 * The menu panel has no role; CSS shows it only with the `open` class, so
 * that class is how the panel's open state reaches the user.
 */
const menu = () => item().parentElement;

/** A parent that owns the open state. */
const Harness = ({ onOpenChange }: { onOpenChange?: (o: boolean) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dropdown
      label="Actions"
      isOpen={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        onOpenChange?.(open);
      }}
      items={items}
    />
  );
};

const renderUncontrolled = (align?: "left" | "right") =>
  render(
    <>
      <Dropdown label="Actions" align={align} items={items} />
      <p>Elsewhere</p>
    </>
  );

describe("Dropdown", () => {
  it("names the trigger by its label", () => {
    renderUncontrolled();

    expect(trigger()).toBeVisible();
  });

  it("names an icon trigger by its aria-label", () => {
    render(
      <Dropdown
        icon={faEllipsisVertical}
        aria-label="More options"
        items={items}
      />
    );

    expect(trigger("More options")).toBeVisible();
  });

  it("styles the trigger with its variant and size", () => {
    render(
      <Dropdown label="Actions" variant="secondary" size="sm" items={items} />
    );

    expect(trigger()).toHaveClass(
      "k-button k-button-secondary k-button-sm k-button-center k-button-shadow k-button-auto-width",
      { exact: true }
    );
  });

  it("starts closed", () => {
    renderUncontrolled();

    expect(menu()).toHaveClass("k-dropdown-menu left", { exact: true });
  });

  it.each(["left", "right"] as const)("aligns the menu %s", (align) => {
    renderUncontrolled(align);

    expect(menu()).toHaveClass(`k-dropdown-menu ${align}`, { exact: true });
  });

  it.each([
    ["label", renderUncontrolled, "Actions"],
    [
      "icon",
      () =>
        render(
          <Dropdown
            icon={faEllipsisVertical}
            aria-label="More options"
            items={items}
          />
        ),
      "More options",
    ],
  ] as const)(
    "tells assistive tech whether its %s trigger's menu is open",
    async (_, renderIt, name) => {
      const user = userEvent.setup();
      renderIt();
      const before = trigger(name).getAttribute("aria-expanded");

      await user.click(trigger(name));

      expect(before).toBe("false");
      expect(trigger(name)).toHaveAttribute("aria-expanded", "true");
    }
  );

  it("opens when the trigger is clicked", async () => {
    const user = userEvent.setup();
    renderUncontrolled();

    await user.click(trigger());

    expect(menu()).toHaveClass("k-dropdown-menu left open", { exact: true });
  });

  it("opens from an icon trigger", async () => {
    const user = userEvent.setup();
    render(
      <Dropdown
        icon={faEllipsisVertical}
        aria-label="More options"
        items={items}
      />
    );

    await user.click(trigger("More options"));

    expect(menu()).toHaveClass("k-dropdown-menu left open", { exact: true });
  });

  it("closes when the trigger is clicked again", async () => {
    const user = userEvent.setup();
    renderUncontrolled();
    await user.click(trigger());

    await user.click(trigger());

    expect(menu()).toHaveClass("k-dropdown-menu left", { exact: true });
  });

  it("closes on a click outside", async () => {
    const user = userEvent.setup();
    renderUncontrolled();
    await user.click(trigger());

    await user.click(screen.getByText("Elsewhere"));

    expect(menu()).toHaveClass("k-dropdown-menu left", { exact: true });
  });

  describe("from the keyboard", () => {
    const renderBetween = () =>
      render(
        <>
          <button>Before</button>
          <Dropdown label="Actions" items={items} />
          <button>After</button>
        </>
      );

    it("closes on Escape and puts focus back on the trigger", async () => {
      const user = userEvent.setup();
      renderBetween();
      await user.click(trigger());
      await user.tab();
      expect(item()).toHaveFocus();

      await user.keyboard("{Escape}");

      expect(menu()).toHaveClass("k-dropdown-menu left", { exact: true });
      expect(trigger()).toHaveFocus();
    });

    it("stays open while Tab moves inside it", async () => {
      const user = userEvent.setup();
      renderBetween();
      await user.click(trigger());

      await user.tab();

      expect(menu()).toHaveClass("open");
    });

    it("closes when Tab leaves it", async () => {
      const user = userEvent.setup();
      renderBetween();
      await user.click(trigger());

      await user.tab();
      await user.tab();

      expect(trigger("After")).toHaveFocus();
      expect(menu()).toHaveClass("k-dropdown-menu left", { exact: true });
    });

    it("closes when Shift+Tab leaves it", async () => {
      const user = userEvent.setup();
      renderBetween();
      await user.click(trigger());

      await user.tab({ shift: true });

      expect(trigger("Before")).toHaveFocus();
      expect(menu()).toHaveClass("k-dropdown-menu left", { exact: true });
    });

    it("leaves a Modal around it open on the Escape that closes it", async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      render(
        <Modal show onClose={onClose} title="Edit person">
          <Dropdown label="Actions" items={items} />
        </Modal>
      );
      await user.click(trigger());

      await user.keyboard("{Escape}");
      expect(onClose).not.toHaveBeenCalled();
      await user.keyboard("{Escape}");

      expect(onClose).toHaveBeenCalledOnce();
    });
  });

  describe("choosing an item", () => {
    it("calls its onClick", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(<Dropdown label="Actions" items={[{ label: "Edit", onClick }]} />);
      await user.click(trigger());

      await user.click(item());

      expect(onClick).toHaveBeenCalledOnce();
    });

    it("closes the menu", async () => {
      const user = userEvent.setup();
      renderUncontrolled();
      await user.click(trigger());

      await user.click(item());

      expect(menu()).toHaveClass("k-dropdown-menu left", { exact: true });
    });

    it("puts focus back on the trigger", async () => {
      const user = userEvent.setup();
      renderUncontrolled();
      await user.click(trigger());

      await user.click(item());

      expect(trigger()).toHaveFocus();
    });

    it("does nothing when the item is disabled", async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      render(
        <Dropdown
          label="Actions"
          items={[{ label: "Edit", onClick, disabled: true }]}
        />
      );
      await user.click(trigger());

      await user.click(item());

      expect(onClick).not.toHaveBeenCalled();
    });
  });

  it("styles an item with the trigger's size and its own variant", () => {
    render(
      <Dropdown
        label="Actions"
        size="sm"
        items={[{ label: "Edit", variant: "danger", onClick: () => {} }]}
      />
    );

    expect(item()).toHaveClass(
      "k-dropdown-item k-dropdown-item-sm k-dropdown-item-danger",
      { exact: true }
    );
  });

  describe("controlled", () => {
    it("opens through the parent's state", async () => {
      const user = userEvent.setup();
      render(<Harness />);

      await user.click(trigger());

      expect(menu()).toHaveClass("k-dropdown-menu left open", { exact: true });
    });

    it("closes through the parent's state on a click outside", async () => {
      const user = userEvent.setup();
      render(
        <>
          <Harness />
          <p>Elsewhere</p>
        </>
      );
      await user.click(trigger());

      await user.click(screen.getByText("Elsewhere"));

      expect(menu()).toHaveClass("k-dropdown-menu left", { exact: true });
    });

    it("stays as the parent says when the trigger is clicked", async () => {
      const user = userEvent.setup();
      render(
        <Dropdown
          label="Actions"
          isOpen
          onOpenChange={() => {}}
          items={items}
        />
      );

      await user.click(trigger());

      expect(menu()).toHaveClass("k-dropdown-menu left open", { exact: true });
    });

    it("asks the parent to close when the open trigger is clicked", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(
        <Dropdown
          label="Actions"
          isOpen
          onOpenChange={onOpenChange}
          items={items}
        />
      );

      await user.click(trigger());

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("asks the parent to close when an item is chosen", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(
        <Dropdown
          label="Actions"
          isOpen
          onOpenChange={onOpenChange}
          items={items}
        />
      );

      await user.click(item());

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("does not report a change on a click outside while closed", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(
        <>
          <Harness onOpenChange={onOpenChange} />
          <p>Elsewhere</p>
        </>
      );

      await user.click(screen.getByText("Elsewhere"));

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });
});
