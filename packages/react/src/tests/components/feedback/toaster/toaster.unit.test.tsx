import Toaster from "../../../../components/feedback/toaster/index.js";
import { hydrate, serverRender } from "../../../support/hydration.js";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { readdirSync, readFileSync } from "fs";
import { toast } from "react-toastify";
import { resolve } from "path";

const componentsDir = resolve(import.meta.dirname, "../../../../components");

const readStyles = (file: string) =>
  readFileSync(resolve(componentsDir, file), "utf8");

const applyStyles = () => {
  const style = document.createElement("style");
  style.textContent = readStyles("feedback/toaster/styles.css");
  document.head.append(style);
  onTestFinished(() => style.remove());
};

describe("Toaster", () => {
  it("shows a toast raised with react-toastify", () => {
    render(<Toaster />);

    act(() => void toast.success("Settings saved"));

    expect(screen.getByRole("alert")).toHaveTextContent("Settings saved");
  });

  it("shows toasts outside the app's root, where a modal can't cover them", () => {
    const { container } = render(<Toaster />);

    act(() => void toast("Invite sent"));

    expect(container).not.toContainElement(screen.getByRole("alert"));
  });

  it("shows a toast raised before it mounted", () => {
    act(() => void toast("Signed in"));

    render(<Toaster />);

    expect(screen.getByRole("alert")).toHaveTextContent("Signed in");
  });

  it("puts toasts at the bottom right, under its own class", () => {
    render(<Toaster />);

    act(() => void toast("Invite sent"));

    expect(screen.getByRole("alert").parentElement).toHaveClass(
      "k-toaster Toastify__toast-container Toastify__toast-container--bottom-right",
      { exact: true }
    );
  });

  it("puts the newest toast first", () => {
    render(<Toaster />);

    act(() => {
      toast("First");
      toast("Second");
    });

    expect(
      screen.getAllByRole("alert").map((alert) => alert.textContent)
    ).toEqual(["Second", "First"]);
  });

  it("closes a toast on a click anywhere on it", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Toaster />);
    act(() => void toast("Invite sent", { onClose }));

    await user.click(screen.getByText("Invite sent"));

    expect(onClose).toHaveBeenCalledOnce();
  });

  // The timer is the progress bar's animation, which jsdom doesn't run: a toast
  // whose bar is hidden never closes by itself.
  it.each(["default", "success", "info", "warning"] as const)(
    "times out a toast of type %s",
    (type) => {
      applyStyles();
      render(<Toaster />);

      act(() => void toast("Settings saved", { type }));

      expect(screen.getByRole("progressbar")).toBeVisible();
    }
  );

  it("gives an error no timer, even one it asks for", () => {
    applyStyles();
    render(<Toaster />);

    act(() => void toast.error("Couldn't save", { autoClose: 3000 }));

    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("gives a rejected promise's toast no timer", async () => {
    applyStyles();
    render(<Toaster />);

    act(
      () =>
        void toast
          .promise(Promise.reject(new Error("Offline")), {
            error: "Couldn't save",
          })
          .catch(() => {})
    );

    expect(await screen.findByText("Couldn't save")).toBeVisible();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("hydrates without a mismatch", async () => {
    const container = serverRender(<Toaster />);

    const { consoleError, onRecoverableError } = await hydrate(
      container,
      <Toaster />
    );

    expect(consoleError).not.toHaveBeenCalled();
    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it("stacks above every other component", () => {
    const others = readdirSync(componentsDir, { recursive: true })
      .map(String)
      .filter((file) => file.endsWith(".css") && !file.includes("toaster"))
      .flatMap((file) => [...readStyles(file).matchAll(/z-index:\s*(\d+)/g)])
      .map(([, zIndex]) => Number(zIndex));

    const [, zIndex] =
      readStyles("feedback/toaster/styles.css").match(
        /--toastify-z-index:\s*(\d+)/
      ) ?? [];

    expect(Number(zIndex)).toBeGreaterThan(Math.max(...others));
  });
});
