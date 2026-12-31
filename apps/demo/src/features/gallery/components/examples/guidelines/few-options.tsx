import { RadioGroup, Select } from "@kosmeo-ui/react";
import { Do, DoDont, Dont } from "../../do-dont";
import { useState } from "react";

const SPEEDS = [
  { value: "ground", label: "Ground, 3 to 5 days" },
  { value: "two-day", label: "Two-day" },
  { value: "overnight", label: "Overnight" },
];

export const FewOptions = () => {
  const [radio, setRadio] = useState<string | null>("ground");
  const [select, setSelect] = useState<string | undefined>("ground");

  return (
    <DoDont why="With two or three options, people can compare them all at a glance and choose in one click. Past five the list gets long, and a Select is easier.">
      <Do caption="Show two or three options in a RadioGroup.">
        <RadioGroup
          label="Shipping speed"
          name="shipping-speed"
          options={SPEEDS}
          value={radio}
          onChange={setRadio}
        />
      </Do>
      <Dont caption="Hide them in a Select.">
        <Select
          label="Shipping speed"
          options={SPEEDS}
          value={select}
          onChange={setSelect}
        />
      </Dont>
    </DoDont>
  );
};
