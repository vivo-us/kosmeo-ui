import { api, createWrapper, serve } from "../support/queryWrapper.js";
import { act, renderHook, waitFor } from "@testing-library/react";
import usePaginated from "../../hooks/usePaginated.js";
import { describe, expect, it } from "vitest";
import { HttpResponse } from "msw";

type Row = { id: number };

/**
 * The cursor page of `total` rows that `url` asks for. A cursor is
 * `from-<index>`, the position of the page's first row, so `nextCursor` and
 * `prevCursor` read the pages either side. `total` comes with
 * `includeTotal=true`.
 */
const page = (url: URL, total = 23) => {
  const limit = Number(url.searchParams.get("limit"));
  const cursor = url.searchParams.get("cursor");
  const start = cursor ? Number(cursor.replace("from-", "")) : 0;
  const rows = Array.from({ length: total }, (_, i) => ({ id: i + 1 })).slice(
    start,
    start + limit
  );
  const hasMore = start + limit < total;
  return {
    data: rows,
    hasMore,
    limit,
    nextCursor: hasMore ? `from-${start + limit}` : null,
    prevCursor: start > 0 ? `from-${Math.max(0, start - limit)}` : null,
    ...(url.searchParams.get("includeTotal") === "true" && { total }),
  };
};

const setup = (
  params?: Record<string, string>,
  options: { includeTotal?: boolean } = {}
) =>
  renderHook(
    ({ params }) =>
      usePaginated<Row>({
        axiosInstance: api(),
        endpoint: "/rows",
        queryKey: "rows",
        params,
        ...options,
      }),
    { wrapper: createWrapper(), initialProps: { params } }
  );

/** Serves 23 rows; every page after the first waits for `release()`. */
const serveDeferred = () => {
  let release!: () => void;
  serve("/rows", async (url) => {
    if (url.searchParams.has("cursor"))
      await new Promise<void>((resolve) => (release = resolve));
    return page(url);
  });
  return { release: () => release() };
};

/** Renders the hook and waits for its first page. */
const loaded = async (
  params?: Record<string, string>,
  options?: { includeTotal?: boolean }
) => {
  const hook = setup(params, options);
  await waitFor(() => expect(hook.result.current.hasNextPage).toBe(true));
  return hook;
};

/** Steps forward to `target`, waiting for each page. */
const goForward = async (
  result: { current: ReturnType<typeof usePaginated<Row>> },
  target: number
) => {
  while (result.current.page < target) {
    const next = result.current.page + 1;
    act(() => result.current.setPage(next));
    await waitFor(() =>
      expect(result.current.data[0]?.id).toBe((next - 1) * 10 + 1)
    );
  }
};

describe("usePaginated", () => {
  it("is loading until the first page arrives", () => {
    serve("/rows", (url) => page(url));

    const { result } = setup();

    expect(result.current.isLoading).toBe(true);
  });

  it("loads the first page", async () => {
    serve("/rows", (url) => page(url));

    const { result } = await loaded();

    expect(result.current.data.map((r) => r.id)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
    ]);
    expect(result.current.hasPreviousPage).toBe(false);
  });

  it("requests the next page with nextCursor and the extra params", async () => {
    const requests = serve("/rows", (url) => page(url));
    const { result } = await loaded({ sort: "name" });

    act(() => result.current.setPage(2));

    await waitFor(() => expect(result.current.data[0]?.id).toBe(11));
    expect(requests.at(-1)?.search).toBe("?sort=name&limit=10&cursor=from-10");
  });

  it("goes back with prevCursor", async () => {
    const requests = serve("/rows", (url) => page(url));
    const { result } = await loaded();
    await goForward(result, 3);

    act(() => result.current.setPage(2));

    await waitFor(() => expect(result.current.data[0]?.id).toBe(11));
    expect(requests.at(-1)?.search).toBe("?limit=10&cursor=from-10");
  });

  it("returns to the first page without a cursor", async () => {
    const requests = serve("/rows", (url) => page(url));
    const { result } = await loaded();
    await goForward(result, 3);

    act(() => result.current.setPage(1));

    await waitFor(() => expect(result.current.data[0]?.id).toBe(1));
    expect(requests.at(-1)?.search).toBe("?limit=10");
  });

  it("can't jump past the next page", async () => {
    serve("/rows", (url) => page(url));
    const { result } = await loaded();

    act(() => result.current.setPage(3));

    expect(result.current.page).toBe(1);
  });

  it("has no next page on the last page", async () => {
    serve("/rows", (url) => page(url));
    const { result } = await loaded();

    await goForward(result, 3);

    expect(result.current.hasNextPage).toBe(false);
    expect(result.current.hasPreviousPage).toBe(true);
  });

  describe("includeTotal", () => {
    it("asks the first page for the total and gives a page count", async () => {
      const requests = serve("/rows", (url) => page(url));

      const { result } = await loaded(undefined, { includeTotal: true });

      expect(requests.at(-1)?.search).toBe("?limit=10&includeTotal=true");
      expect(result.current.total).toBe(23);
      expect(result.current.pageCount).toBe(3);
    });

    it("keeps the total on later pages without asking again", async () => {
      const requests = serve("/rows", (url) => page(url));
      const { result } = await loaded(undefined, { includeTotal: true });

      await goForward(result, 2);

      expect(requests.at(-1)?.search).toBe("?limit=10&cursor=from-10");
      expect(result.current.total).toBe(23);
    });

    it("has no total or page count without it", async () => {
      serve("/rows", (url) => page(url));

      const { result } = await loaded();

      expect(result.current.total).toBeUndefined();
      expect(result.current.pageCount).toBeUndefined();
    });
  });

  it("lifts the Archived filter to its own includeArchived parameter", async () => {
    const requests = serve("/rows", (url) => page(url));

    await loaded({ "filter[includeArchived]": "true" });

    expect(requests.at(-1)?.search).toBe("?includeArchived=true&limit=10");
  });

  it("returns to page 1 when the page size changes", async () => {
    serve("/rows", (url) => page(url));
    const { result } = await loaded();
    act(() => result.current.setPage(2));

    act(() => result.current.setPageSize(5));

    expect(result.current.page).toBe(1);
    await waitFor(() => expect(result.current.data).toHaveLength(5));
  });

  it("returns to page 1 when the params change", async () => {
    serve("/rows", (url) => page(url));
    const { result, rerender } = await loaded({ q: "a" });
    act(() => result.current.setPage(2));

    rerender({ params: { q: "b" } });

    expect(result.current.page).toBe(1);
  });

  it("returns to the first page when the current one comes back empty", async () => {
    let total = 23;
    serve("/rows", (url) => page(url, total));
    const { result } = await loaded();
    await goForward(result, 3);
    total = 20;

    act(() => result.current.refetch());

    await waitFor(() => expect(result.current.page).toBe(1));
  });

  it.each([
    [
      "an error status",
      () => HttpResponse.json(null, { status: 500 }),
      "Request failed with status code 500",
    ],
    ["a network failure", () => HttpResponse.error(), "Network Error"],
  ])("surfaces %s", async (_, respond, message) => {
    serve("/rows", respond);

    const { result } = setup();

    await waitFor(() => expect(result.current.error?.message).toBe(message));
    expect(result.current.data).toEqual([]);
    expect(result.current.hasNextPage).toBe(false);
  });

  it("keeps the previous page on screen while the next one loads", async () => {
    serveDeferred();
    const { result } = await loaded();

    act(() => result.current.setPage(2));

    await waitFor(() => expect(result.current.isFetching).toBe(true));
    expect(result.current.data[0]?.id).toBe(1);
    expect(result.current.isLoading).toBe(false);
  });

  it("shows the next page once it arrives", async () => {
    const server = serveDeferred();
    const { result } = await loaded();
    act(() => result.current.setPage(2));
    await waitFor(() => expect(result.current.isFetching).toBe(true));

    act(() => server.release());

    await waitFor(() => expect(result.current.data[0]?.id).toBe(11));
  });
});
