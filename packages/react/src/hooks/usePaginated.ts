"use client";

import { listParams, type CursorPage, type ListParams } from "./listParams.js";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import type { AxiosInstance } from "axios";

interface UsePaginatedOptions {
  axiosInstance: AxiosInstance;
  /**
   * API endpoint to fetch from (e.g., "/v1/projects"). It takes `limit` and
   * `cursor` and returns `{ data, hasMore, limit, nextCursor, prevCursor }`
   * (standards 5.15).
   */
  endpoint: string;
  /** Query key for React Query caching. */
  queryKey: string;
  /** Organization ID to scope cache keys (prevents stale cross-org data). */
  orgId?: string | null;
  /** Initial page size (default: 10). */
  initialPageSize?: number;
  /**
   * Extra query params: `sort`, `sortDir`, TableFilters' `filter[...]`
   * params. Changing them returns to page 1.
   */
  params?: ListParams;
  /**
   * Asks the first page for `total` (`includeTotal=true`), for a page count
   * and a "51–75 of 240" summary. Only for a list that offers it: one too big
   * to count answers 400.
   */
  includeTotal?: boolean;
  enabled?: boolean;
}

export interface UsePaginatedReturn<T> {
  /** The current page's rows. */
  data: T[];
  /** Current page, starting at 1. */
  page: number;
  pageSize: number;
  /** Rows the filters match across every page, with `includeTotal`. */
  total?: number;
  /** Pages at the current page size, with `includeTotal`. */
  pageCount?: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  /**
   * Goes to the next page, the previous one, or back to the first. A cursor
   * only leads to the page beside it, so there is no jumping ahead.
   */
  setPage: (page: number) => void;
  /** Changes the page size and returns to page 1. */
  setPageSize: (pageSize: number) => void;
  /** True until the first page arrives. */
  isLoading: boolean;
  /** True whenever a page is loading, including after the first. */
  isFetching: boolean;
  error: Error | null;
  refetch: () => void;
}

interface Position {
  page: number;
  /** Reads this page; the first page needs none. */
  cursor?: string;
}

/**
 * One page at a time from a cursor-paginated endpoint, for `Pagination`'s
 * Previous/Next mode: `nextCursor` leads on and `prevCursor` back. With
 * `includeTotal`, the first page's `total` gives a page count. The previous
 * page stays on screen while the next one loads. Use `useInfiniteCursor` for
 * `InfiniteScroll`.
 */
const usePaginated = <T>(
  options: UsePaginatedOptions
): UsePaginatedReturn<T> => {
  const {
    axiosInstance,
    endpoint,
    queryKey,
    orgId,
    initialPageSize = 10,
    params,
    includeTotal = false,
    enabled = true,
  } = options;

  const [position, setPosition] = useState<Position>({ page: 1 });
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const [total, setTotal] = useState<number | undefined>(undefined);

  // A cursor is only valid with the sort and filters that produced it.
  const paramsKey = JSON.stringify(params ?? {});
  const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);
  if (paramsKey !== prevParamsKey) {
    setPrevParamsKey(paramsKey);
    setPosition({ page: 1 });
    setTotal(undefined);
  }

  const { cursor } = position;
  // The standard asks for the total on the first page only.
  const askTotal = includeTotal && cursor === undefined;
  const query = useQuery<CursorPage<T>, Error>({
    queryKey: [
      `${queryKey}-paged`,
      orgId ?? null,
      paramsKey,
      pageSize,
      cursor ?? null,
      askTotal,
    ],
    enabled,
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      const res = await axiosInstance.get<CursorPage<T>>(endpoint, {
        params: {
          ...listParams(params ?? {}),
          limit: pageSize,
          ...(cursor && { cursor }),
          ...(askTotal && { includeTotal: "true" }),
        },
        signal,
      });
      return res.data;
    },
  });

  const loaded = query.data && !query.isPlaceholderData ? query.data : null;

  useEffect(() => {
    if (loaded?.total !== undefined) setTotal(loaded.total);
  }, [loaded]);

  // Rows deleted from the last page can leave it empty, with no row for a
  // prevCursor to start from: start again from the first page.
  useEffect(() => {
    if (loaded && loaded.data.length === 0 && position.page > 1) {
      setPosition({ page: 1 });
    }
  }, [loaded, position.page]);

  const nextCursor = loaded?.hasMore ? loaded.nextCursor : null;
  const prevCursor = loaded?.prevCursor ?? null;

  const setPage = useCallback(
    (target: number) => {
      const { page } = position;
      if (target === 1 && page !== 1) setPosition({ page: 1 });
      else if (target === page + 1 && nextCursor)
        setPosition({ page: target, cursor: nextCursor });
      else if (target === page - 1 && prevCursor)
        setPosition({ page: target, cursor: prevCursor });
    },
    [position, nextCursor, prevCursor]
  );

  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size);
    setPosition({ page: 1 });
  }, []);

  const { refetch } = query;
  const refetchPage = useCallback(() => void refetch(), [refetch]);

  return {
    data: query.data?.data ?? [],
    page: position.page,
    pageSize,
    total,
    pageCount:
      total === undefined
        ? undefined
        : Math.max(1, Math.ceil(total / pageSize)),
    hasNextPage: nextCursor !== null,
    hasPreviousPage: position.page > 1 && prevCursor !== null,
    setPage,
    setPageSize,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: refetchPage,
  };
};

export default usePaginated;
