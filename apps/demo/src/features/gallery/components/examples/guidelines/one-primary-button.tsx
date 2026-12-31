import { Do, DoDont, Dont } from "../../do-dont";
import { Button, Row } from "@kosmeo-ui/react";

export const OnePrimaryButton = () => (
  <DoDont why="The primary button points at the main thing people come to do. When every button is one, nothing is.">
    <Do caption="Keep primary for one action, and make the others secondary.">
      <Row wrap justify="end">
        <Button variant="secondary">Import</Button>
        <Button variant="secondary">Export</Button>
        <Button>Add customer</Button>
      </Row>
    </Do>
    <Dont caption="Make every action primary.">
      <Row wrap justify="end">
        <Button>Import</Button>
        <Button>Export</Button>
        <Button>Add customer</Button>
      </Row>
    </Dont>
  </DoDont>
);
