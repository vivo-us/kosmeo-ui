"use client";

import { listParams, type CursorPage, type ListParams } from "./listParams.js";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import type { AxiosInstance } from "axios";

interface UsePaginatedOptions {
  axiosInstance: AxiosInstance;
  /**
   * API endpoint to fetch from (e.g., "/v1/projects"). It takes `limit` and
   * `cursor` and returns `{ data, hasMore, limit, nextCursor }` (standards 5.15).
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
  enabled?: boolean;
}

export interface UsePaginatedReturn<T> {
  /** The current page's rows. */
  data: T[];
  /** Current page, starting at 1. */
  page: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  /**
   * Goes to a page already visited, or the one after the current page. A
   * cursor only leads forward, so there is no jumping ahead.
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

/**
 * One page at a time from a cursor-paginated endpoint, for `Pagination`'s
 * Previous/Next mode. The list has no total, so there is no page count: the
 * hook remembers each visited page's cursor to go back, and the last page's
 * `nextCursor` to go on. The previous page stays on screen while the next one
 * loads. Use `useInfiniteCursor` for `InfiniteScroll`.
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
    enabled = true,
  } = options;

  const [page, setPageState] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  // cursors[i] reads page i + 1; the first page needs none.
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined]);

  // A cursor is only valid with the sort and filters that produced it.
  const paramsKey = JSON.stringify(params ?? {});
  const [prevParamsKey, setPrevParamsKey] = useState(paramsKey);
  if (paramsKey !== prevParamsKey) {
    setPrevParamsKey(paramsKey);
    setPageState(1);
    setCursors([undefined]);
  }

  const cursor = cursors[page - 1];
  const query = useQuery<CursorPage<T>, Error>({
    queryKey: [
      `${queryKey}-paged`,
      orgId ?? null,
      paramsKey,
      pageSize,
      cursor ?? null,
    ],
    enabled,
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) => {
      const res = await axiosInstance.get<CursorPage<T>>(endpoint, {
        params: {
          ...listParams(params ?? {}),
          limit: pageSize,
          ...(cursor && { cursor }),
        },
        signal,
      });
      return res.data;
    },
  });

  const loaded = query.data && !query.isPlaceholderData ? query.data : null;

  // A refetched page can lead somewhere new, so the cursors after it go.
  useEffect(() => {
    if (!loaded) return;
    const next = loaded.hasMore ? (loaded.nextCursor ?? undefined) : undefined;
    setCursors((prev) => {
      if (prev.length === page + 1 && prev[page] === next) return prev;
      const kept = prev.slice(0, page);
      return next === undefined ? kept : [...kept, next];
    });
  }, [loaded, page]);

  // Rows deleted from the last page can leave it empty; step back.
  useEffect(() => {
    if (loaded && loaded.data.length === 0 && page > 1) {
      setPageState(page - 1);
    }
  }, [loaded, page]);

  const setPage = useCallback(
    (target: number) => {
      if (target >= 1 && target <= cursors.length) setPageState(target);
    },
    [cursors.length]
  );

  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size);
    setPageState(1);
    setCursors([undefined]);
  }, []);

  const { refetch } = query;
  const refetchPage = useCallback(() => void refetch(), [refetch]);

  return {
    data: query.data?.data ?? [],
    page,
    pageSize,
    hasNextPage: !!loaded && cursors.length > page,
    hasPreviousPage: page > 1,
    setPage,
    setPageSize,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    refetch: refetchPage,
  };
};

export default usePaginated;
