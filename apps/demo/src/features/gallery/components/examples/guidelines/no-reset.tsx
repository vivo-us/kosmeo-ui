import { Button, FormActions, Input } from "@kosmeo-ui/react";
import { Do, DoDont, Dont } from "../../do-dont";
import { useState } from "react";

const FILLED = { name: "Northwind Labs", city: "Morton" };

const CustomerFields = ({ reset }: { reset?: boolean }) => {
  const [values, setValues] = useState(FILLED);

  return (
    <>
      <Input
        label="Name"
        value={values.name}
        onChange={(e) => setValues({ ...values, name: e.target.value })}
      />
      <Input
        label="City"
        value={values.city}
        onChange={(e) => setValues({ ...values, city: e.target.value })}
      />
      <FormActions>
        {reset ? (
          <Button
            variant="secondary"
            onClick={() => setValues({ name: "", city: "" })}
          >
            Reset
          </Button>
        ) : (
          <Button variant="secondary">Cancel</Button>
        )}
        <Button>Save changes</Button>
      </FormActions>
    </>
  );
};

export const NoReset = () => (
  <DoDont why="People rarely want to empty a whole form, and Reset sits right beside the button they do want. One wrong click loses everything they typed.">
    <Do caption="Offer Cancel, to leave without saving.">
      <CustomerFields />
    </Do>
    <Dont caption="Add a button that empties every field.">
      <CustomerFields reset />
    </Dont>
  </DoDont>
);
