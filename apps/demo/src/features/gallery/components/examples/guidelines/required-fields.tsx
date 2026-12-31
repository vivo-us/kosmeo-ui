import { Do, DoDont, Dont } from "../../do-dont";
import { Input } from "@kosmeo-ui/react";

export const RequiredFields = () => (
  <DoDont why="Every required field is marked, so an unmarked one is already known to be optional. Saying it twice only adds words to read.">
    <Do caption="Set required, which adds the asterisk and tells screen readers.">
      <Input label="Name" required />
      <Input label="Phone" type="tel" />
    </Do>
    <Dont caption="Write “(optional)” in a label.">
      <Input label="Name" />
      <Input label="Phone (optional)" type="tel" />
    </Dont>
  </DoDont>
);
