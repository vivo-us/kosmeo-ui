import { Do, DoDont, Dont } from "../../do-dont";
import { useState } from "react";
import {
  Button,
  FormActions,
  Input,
  Modal,
  Stepper,
  type StepperStep,
} from "@kosmeo-ui/react";

const LABELS = ["Account", "Plan", "Billing"];

const useSteps = (onFinish?: () => void) => {
  const [current, setCurrent] = useState(0);
  const steps: StepperStep[] = LABELS.map((label, i) => ({
    key: label,
    label,
    status: i < current ? "complete" : i === current ? "active" : "pending",
  }));

  const last = current === LABELS.length - 1;
  const restart = () => setCurrent(0);

  return {
    restart,
    fields: (
      <>
        <Stepper steps={steps} />
        <Input key={current} label={`${LABELS[current]} name`} />
      </>
    ),
    buttons: [
      <Button
        key="back"
        variant="secondary"
        disabled={current === 0}
        onClick={() => setCurrent(current - 1)}
      >
        Back
      </Button>,
      <Button
        key="continue"
        onClick={() => {
          if (!last) return setCurrent(current + 1);
          restart();
          onFinish?.();
        }}
      >
        {last ? "Create customer" : "Continue"}
      </Button>,
    ],
  };
};

const OnAPage = () => {
  const { fields, buttons } = useSteps();

  return (
    <>
      {fields}
      <FormActions>{buttons}</FormActions>
    </>
  );
};

const InAModal = () => {
  const [show, setShow] = useState(false);
  const { fields, buttons, restart } = useSteps(() => setShow(false));

  return (
    <>
      <div>
        <Button variant="secondary" onClick={() => setShow(true)}>
          New customer
        </Button>
      </div>
      <Modal
        show={show}
        title="New customer"
        onClose={() => {
          setShow(false);
          restart();
        }}
        footerButtons={buttons}
      >
        {fields}
      </Modal>
    </>
  );
};

export const MultiStepFlows = () => (
  <DoDont why="A modal has no address to link or come back to, closing it loses every step, and it covers the page people may need to check.">
    <Do caption="Give the flow a page of its own, with a Stepper.">
      <OnAPage />
    </Do>
    <Dont caption="Put the steps in a modal.">
      <InAModal />
    </Dont>
  </DoDont>
);
