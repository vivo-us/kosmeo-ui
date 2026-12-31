import { Do, DoDont, Dont } from "../../do-dont";
import { Alert } from "@kosmeo-ui/react";

export const MessageColours = () => (
  <DoDont why="Red means something is wrong. Use it to get attention for ordinary news, and people stop believing it when something is.">
    <Do caption="Use primary for news, and keep danger for what went wrong.">
      <Alert size="sm">New shipping rates start on March 1.</Alert>
    </Do>
    <Dont caption="Use danger for emphasis.">
      <Alert size="sm" variant="danger">
        New shipping rates start on March 1.
      </Alert>
    </Dont>
  </DoDont>
);
