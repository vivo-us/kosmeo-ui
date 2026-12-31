import { useState } from "react";
import {
  Card,
  InfoRow,
  Row,
  Skeleton,
  StatCard,
  Switch,
  Table,
  type TableColumn,
} from "@kosmeo-ui/react";

interface Shipment {
  id: string;
  carrier: string;
  status: string;
}

const SHIPMENTS: Shipment[] = [
  { id: "SH-1042", carrier: "UPS", status: "In transit" },
  { id: "SH-1043", carrier: "FedEx", status: "Delivered" },
  { id: "SH-1044", carrier: "USPS", status: "Label printed" },
];

const COLUMNS: TableColumn<Shipment>[] = [
  { title: "Shipment", dataKey: "id", width: "30%" },
  { title: "Carrier", dataKey: "carrier", width: "30%" },
  { title: "Status", dataKey: "status" },
];

// The same headers and widths, so nothing moves when the rows arrive.
const LOADING_COLUMNS: TableColumn<number>[] = COLUMNS.map((column) => ({
  title: column.title,
  width: column.width,
  cellElement: () => <Skeleton width="lg" />,
}));

export const Skeletons = () => {
  const [loading, setLoading] = useState(true);

  return (
    <>
      <Switch
        label="Loading"
        checked={loading}
        onChange={(e) => setLoading(e.target.checked)}
      />

      <div className="demo-card-grid">
        <StatCard
          label="Open shipments"
          value={loading ? <Skeleton label="Loading shipments" /> : 3}
        />
        <Card>
          <InfoRow
            label="Warehouse"
            value={loading ? <Skeleton /> : "Morton, IL"}
          />
          <InfoRow
            label="Last pickup"
            value={loading ? <Skeleton /> : "Today, 3:40 PM"}
          />
        </Card>
      </div>

      {loading ? (
        <Table columns={LOADING_COLUMNS} rows={[1, 2, 3]} />
      ) : (
        <Table columns={COLUMNS} rows={SHIPMENTS} rowKey={(s) => s.id} />
      )}

      <Row inline align="center">
        <Skeleton shape="circle" size="sm" />
        <Skeleton shape="circle" size="md" />
        <Skeleton shape="circle" size="lg" />
      </Row>
      <Skeleton lines={3} />
      <Skeleton shape="block" size="md" />
    </>
  );
};
