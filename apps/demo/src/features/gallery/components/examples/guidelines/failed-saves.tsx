import { Button, Col, FormError, Modal, TextArea } from "@kosmeo-ui/react";
import { Do, DoDont, Dont } from "../../do-dont";
import { toast } from "react-toastify";
import { useState } from "react";

const ERROR = "Couldn't save the note: the server took too long. Try again.";

/** Fails the first time, and works on the next try. */
const useSaveNote = () => {
  const [failed, setFailed] = useState(false);

  return () =>
    new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        setFailed(!failed);
        if (failed) resolve();
        else reject(new Error(ERROR));
      }, 1500);
    });
};

const NoteModal = ({ waits }: { waits: boolean }) => {
  const saveNote = useSaveNote();
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setShow(false);
    setNote("");
    setError(null);
  };

  const save = async () => {
    if (!waits) close();
    setSaving(true);
    setError(null);
    try {
      await saveNote();
      if (waits) close();
      toast.success("Note saved");
    } catch {
      if (waits) setError(ERROR);
      else toast.error(ERROR);
    } finally {
      setSaving(false);
    }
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
        dismissible={false}
        footerButtons={[
          <Button
            key="cancel"
            variant="secondary"
            onClick={close}
            disabled={saving}
          >
            Cancel
          </Button>,
          <Button key="save" onClick={save} isLoading={saving}>
            Add note
          </Button>,
        ]}
      >
        <Col>
          {error && <FormError>{error}</FormError>}
          <TextArea
            label="Note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Col>
      </Modal>
    </>
  );
};

export const FailedSaves = () => (
  <DoDont why="A save can fail. If the modal has already closed, what was typed is gone and only a toast is left to say so. Both of these fail the first time: type a note in each and add it.">
    <Do caption="Set isLoading and wait. Show the error in the modal, with the note still there to try again.">
      <NoteModal waits />
    </Do>
    <Dont caption="Close at once, and toast the error when it comes.">
      <NoteModal waits={false} />
    </Dont>
  </DoDont>
);
