import { Button, ConfirmationModal } from "@kosmeo-ui/react";
import { Do, DoDont, Dont } from "../../do-dont";
import { useState } from "react";

const DeleteCustomer = ({
  title,
  body,
  confirm,
  cancel,
}: {
  title: string;
  body: string;
  confirm: string;
  cancel: string;
}) => {
  const [show, setShow] = useState(false);
  const hide = () => setShow(false);

  return (
    <div>
      <Button variant="danger" onClick={() => setShow(true)}>
        Delete customer
      </Button>
      <ConfirmationModal
        show={show}
        handleHide={hide}
        handleConfirm={hide}
        title={title}
        body={body}
        confirmButtonText={confirm}
        cancelButtonText={cancel}
      />
    </div>
  );
};

export const Confirmations = () => (
  <DoDont why="A confirmation only helps if it tells people something they can check. Open both: only one says what is about to be lost.">
    <Do caption="Name the item and what will happen, and label both buttons with what they do.">
      <DeleteCustomer
        title="Delete Northwind Labs?"
        body="This deletes the customer and its 12 orders. It can't be undone."
        confirm="Delete customer"
        cancel="Keep customer"
      />
    </Do>
    <Dont caption="Ask “Are you sure?” with Yes and No.">
      <DeleteCustomer
        title="Confirm"
        body="Are you sure?"
        confirm="Yes"
        cancel="No"
      />
    </Dont>
  </DoDont>
);
