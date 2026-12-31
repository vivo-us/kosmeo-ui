import { faPen } from "@fortawesome/free-solid-svg-icons";
import { Do, DoDont, Dont } from "../../do-dont";
import {
  Badge,
  Button,
  IconButton,
  Row,
  RowActions,
  Table,
  Tooltip,
} from "@kosmeo-ui/react";

const ORDERS = [
  { id: "1042", status: "Paid", variant: "success" },
  { id: "1041", status: "Overdue", variant: "danger" },
  { id: "1040", status: "Paid", variant: "success" },
] as const;

export const TableRows = () => (
  <DoDont why="A table is for scanning. Whatever repeats on every row stops standing out, and hides the one row that needs attention.">
    <Do caption="Show one Badge, and a quiet IconButton with a Tooltip.">
      <Table
        rows={[...ORDERS]}
        rowKey={(order) => order.id}
        columns={[
          { title: "Order", dataKey: "id" },
          {
            title: "Status",
            cellElement: ({ status, variant }) => (
              <Badge size="sm" variant={variant} subtle>
                {status}
              </Badge>
            ),
          },
          {
            title: "Actions",
            align: "right",
            cellElement: ({ id }) => (
              <RowActions align="end">
                <Tooltip content="Edit">
                  <IconButton
                    icon={faPen}
                    size="sm"
                    variant="light"
                    aria-label={`Edit order ${id}`}
                  />
                </Tooltip>
              </RowActions>
            ),
          },
        ]}
      />
    </Do>
    <Dont caption="Repeat a primary button and several badges on every row.">
      <Table
        rows={[...ORDERS]}
        rowKey={(order) => order.id}
        columns={[
          { title: "Order", dataKey: "id" },
          {
            title: "Status",
            cellElement: ({ status, variant }) => (
              <Row inline wrap size="sm">
                <Badge size="sm" variant={variant}>
                  {status}
                </Badge>
                <Badge size="sm" variant="primary">
                  Web
                </Badge>
                <Badge size="sm" variant="warning">
                  Ground
                </Badge>
              </Row>
            ),
          },
          {
            title: "Actions",
            align: "right",
            cellElement: () => <Button size="sm">Edit</Button>,
          },
        ]}
      />
    </Dont>
  </DoDont>
);
