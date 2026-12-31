"use client";

import type { InfiniteScrollMenuLimitOption } from "../types.js";
import Select from "../../../inputs/select/index.js";
import { useId } from "react";
import "./styles.css";

interface LimitProps {
  limitOptions: InfiniteScrollMenuLimitOption[];
  onLimitChange: (limitOptions: InfiniteScrollMenuLimitOption[]) => void;
}

const Limit = ({ limitOptions, onLimitChange }: LimitProps) => {
  const id = useId();
  const selected = limitOptions.find((option) => option.selected);

  const handleChange = (value: string | undefined) => {
    if (value === undefined) return;
    onLimitChange(
      limitOptions.map((option) => ({
        ...option,
        selected: String(option.value) === value,
      }))
    );
  };

  return (
    <div className="k-infinite-scroll-header-field">
      <label htmlFor={id}>Results Per Page:</label>
      {/* Select works in strings. */}
      <Select
        id={id}
        size="sm"
        // Without one, Select would pick the first size by itself.
        placeholder={selected ? undefined : "None"}
        value={selected && String(selected.value)}
        options={limitOptions.map((option) => ({
          value: String(option.value),
          label: String(option.value),
        }))}
        onChange={handleChange}
      />
    </div>
  );
};

export default Limit;
