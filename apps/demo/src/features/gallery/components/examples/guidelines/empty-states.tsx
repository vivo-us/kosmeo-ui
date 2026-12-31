import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button, EmptyState } from "@kosmeo-ui/react";
import { Do, DoDont, Dont } from "../../do-dont";

export const EmptyStates = () => (
  <DoDont why="Nothing here could mean nothing yet, no matches or no access. Say which it is, and what to do about it.">
    <Do caption="Put an EmptyState in the table's place, with one action at most.">
      <EmptyState
        layout="block"
        icon={<FontAwesomeIcon icon={faMagnifyingGlass} />}
        action={<Button variant="secondary">Clear filters</Button>}
      >
        No customers match these filters.
      </EmptyState>
    </Do>
    <Dont caption="Say only that there is nothing.">
      <EmptyState layout="block">No data.</EmptyState>
    </Dont>
  </DoDont>
);
