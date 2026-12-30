"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listParams, uniqueRows, type CursorPage } from "./listParams.js";
import { useInfiniteQuery } from "@tanstack/react-query";
import type { AxiosInstance } from "axios";

interface UseInfiniteCursorOptions {
  axiosInstance: AxiosInstance;
  /** API endpoint to fetch from (e.g., "/v1/projects"). */
  endpoint: string;
  /**
   * Query key stem. A string keys the list under `${queryKey}-infinite`; an
   * array keys it under `[...queryKey, "infinite"]`, for apps that invalidate
   * by a multi-segment prefix.
   */
  queryKey: string | (string | null)[];
  /** Organization ID to scope cache keys (prevents stale cross-org data). */
  orgId?: string | null;
  /** Page size until InfiniteScroll sends its own (default: 25, InfiniteScroll's default). */
  initialLimit?: number;
  /**
   * Asks the first page for `total` (`includeTotal=true`). Only for a list
   * that offers it: one too big to count answers 400.
   */
  includeTotal?: boolean;
  enabled?: boolean;
}

export interface UseInfiniteReturn<T> {
  /** Every row loaded so far, across pages. */
  data: T[];
  hasMore: boolean;
  /** Rows the filters match across every page, with `includeTotal`. */
  total?: number;
  /** True until the first page arrives. */
  isLoading: boolean;
  /** True while a later page loads. */
  isLoadingMore: boolean;
  isReloading: boolean;
  /** The failed request's error, or null; cleared once a load succeeds. */
  error: Error | null;
  /** Starts the list again with InfiniteScroll's sort, filters and page size. */
  onQueryChange: (queryString: string) => void;
  /**
   * Loads the next page, if there is one and none is loading. After a failed
   * load, retries that load.
   */
  loadMore: () => void;
  reload: () => void;
}

/**
 * A cursor-paginated list for `InfiniteScroll`, against an endpoint that
 * takes `limit`, `cursor`, `sort`, `sortDir`, `filter[...]` and
 * `includeArchived` and returns `{ data, hasMore, limit, nextCursor }`
 * (standards 5.15). A cursor is only valid with the sort and filters that
 * produced it, so a new query starts the list again from its first page.
 */
const useInfiniteCursor = <T extends { id: number | string }>(
  options: UseInfiniteCursorOptions
): UseInfiniteReturn<T> => {
  const {
    axiosInstance,
    endpoint,
    queryKey,
    orgId,
    initialLimit = 25,
    includeTotal = false,
    enabled = true,
  } = options;

  const defaultQuery = `limit=${initialLimit}`;
  // Null until the first onQueryChange: fetching the default first would be
  // thrown away when InfiniteScroll applies its menu's sort and filters.
  const [queryString, setQueryString] = useState<string | null>(null);
  const lastQueryRef = useRef<string | null>(null);

  // An array stem nests "infinite" as its own segment so prefix invalidations
  // like `["projects", projectId]` still match.
  const infiniteKey = Array.isArray(queryKey)
    ? [...queryKey, "infinite", orgId ?? null, queryString, includeTotal]
    : [`${queryKey}-infinite`, orgId ?? null, queryString, includeTotal];

  const query = useInfiniteQuery<CursorPage<T>, Error>({
    queryKey: infiniteKey,
    enabled: enabled && queryString !== null,
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) =>
      last.hasMore && last.nextCursor ? last.nextCursor : undefined,
    queryFn: async ({ pageParam, signal }) => {
      const params = new URLSearchParams(
        listParams(queryString ?? defaultQuery)
      );
      if (pageParam) params.set("cursor", pageParam as string);
      // The standard asks for the total on the first page only.
      else if (includeTotal) params.set("includeTotal", "true");
      const res = await axiosInstance.get<CursorPage<T>>(
        `${endpoint}?${params.toString()}`,
        { signal }
      );
      return res.data;
    },
    staleTime: 0,
    gcTime: 0,
  });

  const queryRef = useRef(query);
  queryRef.current = query;

  const onQueryChange = useCallback((newQueryString: string) => {
    const normalized = new URLSearchParams(newQueryString).toString();
    if (normalized === lastQueryRef.current) return;
    lastQueryRef.current = normalized;
    setQueryString(normalized);
  }, []);

  const loadMore = useCallback(() => {
    const q = queryRef.current;
    if (q.isRefetchError) {
      void q.refetch({ cancelRefetch: false });
      return;
    }
    // cancelRefetch: false joins a request already in flight. The default
    // cancels and resends it, and isFetchingNextPage can't stop that: it's
    // read from a render, so two calls in one tick both see it false.
    if (q.hasNextPage) void q.fetchNextPage({ cancelRefetch: false });
  }, []);

  // InfiniteScroll sends its menu's query from an effect, and a child's effects
  // run before this one. Nothing sent one? Load the default page.
  useEffect(() => {
    if (lastQueryRef.current === null) onQueryChange(defaultQuery);
  }, [defaultQuery, onQueryChange]);

  const reload = useCallback(() => {
    void queryRef.current.refetch();
  }, []);

  const data = useMemo(() => uniqueRows(query.data?.pages ?? []), [query.data]);

  // After a failure, stop offering pages: reload() retries.
  const hasMore = query.isError ? false : query.hasNextPage;

  return {
    data,
    hasMore,
    total: query.data?.pages[0]?.total,
    isLoading: query.isLoading || (enabled && queryString === null),
    isLoadingMore: query.isFetchingNextPage,
    isReloading:
      query.isRefetching && !query.isFetchingNextPage && data.length > 0,
    error: query.error,
    onQueryChange,
    loadMore,
    reload,
  };
};

export default useInfiniteCursor;
