import { Do, DoDont, Dont } from "../../do-dont";
import { Input } from "@kosmeo-ui/react";
import { useState } from "react";

export const FieldLabels = () => {
  const [labelled, setLabelled] = useState("90210");
  const [unlabelled, setUnlabelled] = useState("90210");

  return (
    <DoDont why="A placeholder goes as soon as someone types, and with it what the field was for. Clear the second field to see what it asks.">
      <Do caption="Give the field a label, and put what people need to know in helperText.">
        <Input
          label="ZIP code"
          helperText="Where the order ships from"
          value={labelled}
          onChange={(e) => setLabelled(e.target.value)}
        />
      </Do>
      <Dont caption="Use the placeholder as the label.">
        <Input
          placeholder="ZIP code the order ships from"
          value={unlabelled}
          onChange={(e) => setUnlabelled(e.target.value)}
        />
      </Dont>
    </DoDont>
  );
};
