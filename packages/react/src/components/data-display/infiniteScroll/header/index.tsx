"use client";

import type { DropdownItem } from "../../../inputs/dropdown/index.js";
import IconButton from "../../../buttons/iconButton/index.js";
import Dropdown from "../../../inputs/dropdown/index.js";
import RefreshButton from "./refreshButton.js";
import DeleteButton from "./deleteButton.js";
import Limit from "./limit.js";
import Sort from "./sort.js";
import "./styles.css";
import {
  faDownload,
  faEllipsisVertical,
  faPlus,
} from "@fortawesome/free-solid-svg-icons";
import type {
  SortDirection,
  InfiniteScrollMenu,
  InfiniteScrollMenuLimitOption,
  InfiniteScrollMenuSortDataKey,
  TableRow,
} from "../types.js";

interface HeaderProps<TData> {
  title: string;
  titleAs: NonNullable<InfiniteScrollMenu["titleAs"]>;
  optionsDropdown?: DropdownItem[];
  onDownload?: () => void;
  limitOptions: InfiniteScrollMenuLimitOption[];
  sortBy: InfiniteScrollMenuSortDataKey[];
  sortDirection?: SortDirection;
  rows: TableRow<TData>[];
  selectedRows: Set<number>;
  allSelected: boolean;
  onLimitChange: (limitOptions: InfiniteScrollMenuLimitOption[]) => void;
  onSortByChange: (sortBy: InfiniteScrollMenuSortDataKey[]) => void;
  onSortDirectionChange: (sortDirection: SortDirection) => void;
  onAddNew?: () => void;
  onDelete?: (rows: TableRow<TData>[]) => void;
  onRefetch: () => void;
  isReloading?: boolean;
}

const Header = <TData extends object>(props: HeaderProps<TData>) => {
  const Title = props.titleAs;
  return (
    <div className="k-infinite-scroll-header">
      <div className="k-infinite-scroll-header-buttons-container">
        <Title className="k-infinite-scroll-header-title">{props.title}</Title>
        <RefreshButton
          onRefetch={props.onRefetch}
          isReloading={props.isReloading}
        />
        {props.onDownload && (
          <IconButton
            size="sm"
            variant="secondary"
            onClick={props.onDownload}
            aria-label="Download"
            icon={faDownload}
          />
        )}
        {props.onAddNew && (
          <IconButton
            size="sm"
            variant="success"
            onClick={props.onAddNew}
            aria-label="Add new"
            icon={faPlus}
          />
        )}
        <DeleteButton<TData>
          rows={props.rows}
          selectedRows={props.selectedRows}
          allSelected={props.allSelected}
          onDelete={props.onDelete}
        />
        {!!props.optionsDropdown?.length && (
          <Dropdown
            icon={faEllipsisVertical}
            aria-label="More options"
            size="sm"
            variant="secondary"
            align="left"
            renderCaret={false}
            items={props.optionsDropdown}
          />
        )}
      </div>
      <div className="k-infinite-scroll-header-limit-sort-container">
        <Limit
          limitOptions={props.limitOptions}
          onLimitChange={props.onLimitChange}
        />
        {props.sortBy.length > 0 && (
          <Sort
            sortBy={props.sortBy}
            sortDirection={props.sortDirection}
            onSortByChange={props.onSortByChange}
            onSortDirectionChange={props.onSortDirectionChange}
          />
        )}
      </div>
    </div>
  );
};

export default Header;
