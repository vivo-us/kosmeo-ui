"use client";

import type { InfiniteScrollMenuSortDataKey, SortDirection } from "../types.js";
import Select from "../../../inputs/select/index.js";
import { useId } from "react";
import "./styles.css";

interface SortProps {
  sortBy: InfiniteScrollMenuSortDataKey[];
  sortDirection?: SortDirection;
  onSortByChange: (sortBy: InfiniteScrollMenuSortDataKey[]) => void;
  onSortDirectionChange: (sortDirection: SortDirection) => void;
}

const DIRECTIONS: { value: SortDirection; label: string }[] = [
  { value: "asc", label: "Ascending" },
  { value: "desc", label: "Descending" },
];

const Sort = (props: SortProps) => {
  const id = useId();

  const handleSortByChange = (dataKey: string | undefined) =>
    props.onSortByChange(
      props.sortBy.map((key) => ({ ...key, selected: key.dataKey === dataKey }))
    );

  return (
    <div className="k-infinite-scroll-header-field">
      <label htmlFor={id}>Sort By:</label>
      <Select
        id={id}
        size="sm"
        placeholder="None"
        value={props.sortBy.find((key) => key.selected)?.dataKey}
        options={props.sortBy.map((key) => ({
          value: key.dataKey,
          label: key.displayName,
        }))}
        onChange={handleSortByChange}
      />
      <Select<SortDirection>
        aria-label="Sort direction"
        size="sm"
        value={props.sortDirection ?? "desc"}
        options={DIRECTIONS}
        onChange={(direction) =>
          direction && props.onSortDirectionChange(direction)
        }
      />
    </div>
  );
};

export default Sort;
