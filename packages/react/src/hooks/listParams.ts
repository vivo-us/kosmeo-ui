/**
 * A page of a cursor-paginated list, as VIVO APIs return it (standards
 * 5.15). `nextCursor` is null on the last page and `prevCursor` on the first.
 * `total` is there only when the request asked `includeTotal=true` and the
 * list offers it.
 */
export interface CursorPage<T> {
  data: T[];
  hasMore: boolean;
  limit: number;
  nextCursor: string | null;
  prevCursor: string | null;
  total?: number;
}

export type ListParams = Record<string, string | number | boolean | undefined>;

/**
 * The request parameters for a list query, from InfiniteScroll's query string
 * or TableFilters' params. The "Archived" filter arrives as
 * `filter[includeArchived]`, but `includeArchived` is a parameter of its own,
 * not a filter clause, so it is lifted out; absent, archived rows are left out.
 */
export const listParams = (
  query: string | ListParams
): Record<string, string> => {
  const entries =
    typeof query === "string"
      ? [...new URLSearchParams(query)]
      : Object.entries(query)
          .filter(([, value]) => value !== undefined)
          .map(([key, value]) => [key, String(value)]);
  const params: Record<string, string> = Object.fromEntries(entries);

  const archived = params["filter[includeArchived]"];
  delete params["filter[includeArchived]"];
  delete params["filter[includeArchived_op]"];
  if (archived === "true") params.includeArchived = "true";
  return params;
};

/** Rows from every page, without the repeats a row moved between pages leaves. */
export const uniqueRows = <T extends { id: number | string }>(
  pages: CursorPage<T>[]
): T[] => {
  const seen = new Set<number | string>();
  const rows: T[] = [];
  for (const row of pages.flatMap((page) => page.data)) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    rows.push(row);
  }
  return rows;
};
