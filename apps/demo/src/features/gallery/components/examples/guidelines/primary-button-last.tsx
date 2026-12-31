import { Button, FormActions } from "@kosmeo-ui/react";
import { Do, DoDont, Dont } from "../../do-dont";

export const PrimaryButtonLast = () => (
  <DoDont why="With one rule on pages, in forms and in modals, people never have to look for the button that finishes the job.">
    <Do caption="Put Cancel first and the primary button last.">
      <FormActions>
        <Button variant="secondary">Cancel</Button>
        <Button>Save changes</Button>
      </FormActions>
    </Do>
    <Dont caption="Put the primary button anywhere but last.">
      <FormActions>
        <Button>Save changes</Button>
        <Button variant="secondary">Cancel</Button>
      </FormActions>
    </Dont>
  </DoDont>
);
