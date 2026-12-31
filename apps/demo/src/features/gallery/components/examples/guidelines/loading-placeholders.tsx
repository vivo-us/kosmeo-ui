import { Do, DoDont, Dont } from "../../do-dont";
import { useState } from "react";
import {
  Card,
  Centered,
  InfoRow,
  Skeleton,
  Spinner,
  Switch,
} from "@kosmeo-ui/react";

const WAREHOUSE = [
  { label: "Warehouse", value: "Morton, IL" },
  { label: "Last pickup", value: "Today, 3:40 PM" },
  { label: "Open orders", value: "128" },
];

export const LoadingPlaceholders = () => {
  const [loading, setLoading] = useState(true);

  return (
    <DoDont
      why="A placeholder shaped like the content keeps the page still when it arrives. Switch Loading off and watch the height of each card."
      controls={
        <Switch
          size="sm"
          label="Loading"
          checked={loading}
          onChange={(e) => setLoading(e.target.checked)}
        />
      }
    >
      <Do caption="Keep the labels you have, and put a Skeleton in place of each value.">
        <Card>
          {WAREHOUSE.map(({ label, value }, i) => (
            <InfoRow
              key={label}
              label={label}
              value={
                loading ? (
                  // One label for the whole card: the rest stay silent.
                  <Skeleton label={i === 0 ? "Loading warehouse" : undefined} />
                ) : (
                  value
                )
              }
            />
          ))}
        </Card>
      </Do>
      <Dont caption="Use a Spinner where you know the shape of what's coming.">
        <Card>
          {loading ? (
            <Centered>
              <Spinner />
            </Centered>
          ) : (
            WAREHOUSE.map((row) => <InfoRow key={row.label} {...row} />)
          )}
        </Card>
      </Dont>
    </DoDont>
  );
};
