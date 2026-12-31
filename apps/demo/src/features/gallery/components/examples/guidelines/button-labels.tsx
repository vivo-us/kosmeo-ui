import { Button, FormActions } from "@kosmeo-ui/react";
import { Do, DoDont, Dont } from "../../do-dont";

export const ButtonLabels = () => (
  <DoDont why="People read the button before the text around it, so its label should say what it does on its own.">
    <Do caption="Use a verb and a noun, in sentence case.">
      <FormActions>
        <Button variant="secondary">Cancel</Button>
        <Button>Save changes</Button>
      </FormActions>
    </Do>
    <Dont caption="Use a word that would fit any form.">
      <FormActions>
        <Button variant="secondary">Cancel</Button>
        <Button>Submit</Button>
      </FormActions>
    </Dont>
  </DoDont>
);
