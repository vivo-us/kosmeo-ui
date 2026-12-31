import { useCustomerColumns } from "../hooks/use-customer-columns";
import { useDeleteCustomers } from "../api/delete-customers";
import { useCustomers } from "../api/get-customers";
import { CUSTOMER_FILTERS } from "../utils/filters";
import { getErrorMessage } from "@/lib/api-client";
import { downloadCsv } from "../utils/to-csv";
import type { Customer } from "@/types/api";
import { useNavigate } from "react-router";
import { paths } from "@/config/paths";
import { toast } from "react-toastify";
import { useState } from "react";
import {
  ConfirmationModal,
  InfiniteScroll,
  type InfiniteScrollMenu,
  type TableRow,
} from "@kosmeo-ui/react";

const menu: InfiniteScrollMenu = {
  title: "Customers",
  limitOptions: [
    { value: 10, selected: false },
    { value: 25, selected: true },
    { value: 50, selected: false },
  ],
  filters: CUSTOMER_FILTERS,
  sort: {
    sortDataKeys: [
      { dataKey: "signedUp", displayName: "Signed up", selected: true },
      { dataKey: "name", displayName: "Name", selected: false },
      { dataKey: "mrr", displayName: "MRR", selected: false },
      { dataKey: "seats", displayName: "Seats", selected: false },
    ],
    sortDirection: "desc",
  },
};

const plural = (n: number) => `${n} customer${n === 1 ? "" : "s"}`;

export const CustomersList = () => {
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<TableRow<Customer>[]>([]);
  const {
    data,
    hasMore,
    isLoading,
    isLoadingMore,
    isReloading,
    error,
    onQueryChange,
    loadMore,
    reload,
  } = useCustomers();

  const deleteCustomers = useDeleteCustomers({
    mutationConfig: {
      onSuccess: (_, { customerIds }) => {
        toast.success(`Deleted ${plural(customerIds.length)}`);
        setPendingDelete([]);
      },
    },
  });

  const columns = useCustomerColumns();

  return (
    <>
      <InfiniteScroll<Customer>
        menu={menu}
        columns={columns}
        data={data}
        rowKey={(c) => c.id}
        hasMore={hasMore}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        isReloading={isReloading}
        error={error}
        onQueryChange={onQueryChange}
        onLoadMore={loadMore}
        onReload={reload}
        onRowClick={(c) => navigate(paths.app.customer.getHref(c.id))}
        onAddNew={() => navigate(paths.app.newCustomer.getHref())}
        onDelete={setPendingDelete}
        onDownload={() => downloadCsv(data, "customers.csv")}
        emptyMessage="No customers match these filters"
      />
      <ConfirmationModal
        show={pendingDelete.length > 0}
        title="Delete customers"
        body={`Delete ${plural(pendingDelete.length)}? This can't be undone.`}
        confirmButtonText="Delete"
        handleHide={() => {
          deleteCustomers.reset();
          setPendingDelete([]);
        }}
        handleConfirm={() =>
          deleteCustomers.mutate({
            customerIds: pendingDelete.map((row) => row.data.id),
          })
        }
        isLoading={deleteCustomers.isPending}
        error={deleteCustomers.error && getErrorMessage(deleteCustomers.error)}
      />
    </>
  );
};
