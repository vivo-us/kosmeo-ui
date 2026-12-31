import { Do, DoDont, Dont } from "../../do-dont";
import { Button } from "@kosmeo-ui/react";
import { toast } from "react-toastify";

export const ToastPosition = () => (
  <DoDont why="People learn one place to look for the result of what they did. Toaster puts every toast at the bottom right.">
    <Do caption="Raise a toast and leave where it goes to Toaster.">
      <div>
        <Button
          variant="secondary"
          onClick={() => toast.success("Settings saved")}
        >
          Save settings
        </Button>
      </div>
    </Do>
    <Dont caption="Pass a position of its own.">
      <div>
        <Button
          variant="secondary"
          onClick={() =>
            toast.success("Settings saved", { position: "top-center" })
          }
        >
          Save settings
        </Button>
      </div>
    </Dont>
  </DoDont>
);
