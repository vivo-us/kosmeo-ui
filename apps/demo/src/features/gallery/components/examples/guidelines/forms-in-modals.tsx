import { Button, Modal, TextArea } from "@kosmeo-ui/react";
import { Do, DoDont, Dont } from "../../do-dont";
import { useState } from "react";

const NoteModal = ({ dismissible }: { dismissible: boolean }) => {
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");

  const close = () => {
    setShow(false);
    setNote("");
  };

  return (
    <>
      <div>
        <Button variant="secondary" onClick={() => setShow(true)}>
          Add a note
        </Button>
      </div>
      <Modal
        show={show}
        title="Add a note"
        onClose={close}
        dismissible={dismissible}
        footerButtons={[
          <Button key="cancel" variant="secondary" onClick={close}>
            Cancel
          </Button>,
          <Button key="save" onClick={close}>
            Save note
          </Button>,
        ]}
      >
        <TextArea
          label="Note"
          placeholder="Type something, then click outside the modal"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </Modal>
    </>
  );
};

export const FormsInModals = () => (
  <DoDont why="By default Escape or a click outside closes a modal, and in a form that throws away everything typed. Open each one, type a note and click outside it.">
    <Do caption="Set dismissible={false}, and always include Cancel: it's the way out.">
      <NoteModal dismissible={false} />
    </Do>
    <Dont caption="Leave the default on a form. Keep it for modals that only show information.">
      <NoteModal dismissible />
    </Dont>
  </DoDont>
);
