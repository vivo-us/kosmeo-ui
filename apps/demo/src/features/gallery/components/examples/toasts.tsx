import { Button, Modal, Row } from "@kosmeo-ui/react";
import { toast } from "react-toastify";
import { useState } from "react";

const save = () => new Promise((resolve) => setTimeout(resolve, 2000));

// The Toaster itself is in app/provider.tsx: an app renders one, at its root.
export const Toasts = () => {
  const [showModal, setShowModal] = useState(false);
  const close = () => setShowModal(false);

  return (
    <>
      <Row wrap>
        <Button
          variant="secondary"
          onClick={() => toast.success("Settings saved")}
        >
          Success
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast.error("Couldn't save the settings. Try again.")}
        >
          Error
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast.warning("Two rows were skipped")}
        >
          Warning
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast.info("An export is running")}
        >
          Info
        </Button>
        <Button variant="secondary" onClick={() => toast("Invite sent")}>
          Plain
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.promise(save, { pending: "Saving", success: "Saved" })
          }
        >
          Promise
        </Button>
      </Row>
      <Row wrap>
        <Button variant="secondary" onClick={() => setShowModal(true)}>
          Open a modal that raises toasts
        </Button>
      </Row>
      <Modal
        show={showModal}
        title="Toasts over a modal"
        onClose={close}
        footerButtons={[
          <Button key="close" variant="secondary" onClick={close}>
            Close
          </Button>,
          <Button
            key="raise"
            onClick={() => toast.success("Raised from the modal")}
          >
            Raise a toast
          </Button>,
        ]}
      >
        A toast raised while a modal is open shows above its backdrop, and can
        be clicked.
      </Modal>
    </>
  );
};
