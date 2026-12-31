import SettingsGroup from "../../../../components/layout/settingsGroup/index.js";
import Input from "../../../../components/inputs/input/index.js";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("SettingsGroup", () => {
  it("groups its fields in a region named by the title", () => {
    render(
      <SettingsGroup title="Workspace">
        <Input label="Name" />
      </SettingsGroup>
    );

    const group = screen.getByRole("region", { name: "Workspace" });
    expect(within(group).getByLabelText("Name")).toBeVisible();
  });

  it("shows the description", () => {
    render(
      <SettingsGroup title="Workspace" description="Shown on invoices.">
        <Input label="Name" />
      </SettingsGroup>
    );

    expect(screen.getByText("Shown on invoices.")).toBeVisible();
  });

  it.each([
    { as: undefined, level: 3 },
    { as: "h2", level: 2 },
    { as: "h4", level: 4 },
  ] as const)(
    "titles the group with a level $level heading when as is $as",
    ({ as, level }) => {
      render(
        <SettingsGroup title="Workspace" as={as}>
          <Input label="Name" />
        </SettingsGroup>
      );

      expect(
        screen.getByRole("heading", { name: "Workspace", level })
      ).toBeVisible();
    }
  );
});
