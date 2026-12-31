import { api, createWrapper, serve } from "../support/queryWrapper.js";
import { act, renderHook, waitFor } from "@testing-library/react";
import useInfiniteCursor from "../../hooks/useInfiniteCursor.js";
import { describe, expect, it } from "vitest";
import { HttpResponse } from "msw";

type Row = { id: number };

/** Two cursor pages: ids 1–3 then 3–5 (3 repeats across the boundary). */
const twoPages = (url: URL) =>
  url.searchParams.get("cursor") === "p2"
    ? {
        data: [{ id: 3 }, { id: 4 }, { id: 5 }],
        hasMore: false,
        limit: 3,
        nextCursor: null,
      }
    : {
        data: [{ id: 1 }, { id: 2 }, { id: 3 }],
        hasMore: true,
        limit: 3,
        nextCursor: "p2",
      };

const setup = (respond: (url: URL) => unknown = twoPages) => {
  const requests = serve("/rows", respond);
  const hook = renderHook(
    () =>
      useInfiniteCursor<Row>({
        axiosInstance: api(),
        endpoint: "/rows",
        queryKey: "rows",
        initialLimit: 3,
      }),
    { wrapper: createWrapper() }
  );
  return { ...hook, requests };
};

describe("useInfiniteCursor", () => {
  it("loads the first page", async () => {
    const { result, requests } = setup();

    await waitFor(() => expect(result.current.data).toHaveLength(3));
    expect(result.current.hasMore).toBe(true);
    expect(requests.map((url) => url.search)).toEqual(["?limit=3"]);
  });

  it("loads the next page with the last page's cursor, dropping repeats", async () => {
    const { result, requests } = setup();
    await waitFor(() => expect(result.current.data).toHaveLength(3));

    act(() => result.current.loadMore());

    await waitFor(() =>
      expect(result.current.data.map((r) => r.id)).toEqual([1, 2, 3, 4, 5])
    );
    expect(result.current.hasMore).toBe(false);
    expect(requests.at(-1)?.search).toBe("?limit=3&cursor=p2");
  });

  it("reports a later page loading as isLoadingMore, not isLoading", async () => {
    let release!: () => void;
    const { result } = setup(async (url) => {
      if (url.searchParams.has("cursor"))
        await new Promise<void>((resolve) => (release = resolve));
      return twoPages(url);
    });
    await waitFor(() => expect(result.current.data).toHaveLength(3));

    act(() => result.current.loadMore());

    await waitFor(() => expect(result.current.isLoadingMore).toBe(true));
    expect(result.current.isLoading).toBe(false);
    act(() => release());
  });

  it("fetches nothing when the same query is sent again", async () => {
    const { result, requests } = setup();
    await waitFor(() => expect(result.current.data).toHaveLength(3));

    act(() => result.current.onQueryChange("limit=3"));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(requests).toHaveLength(1);
  });

  it("starts the list again when the query changes", async () => {
    const { result, requests } = setup();
    await waitFor(() => expect(result.current.data).toHaveLength(3));

    act(() => result.current.onQueryChange("limit=3&sort=name&sortDir=asc"));

    await waitFor(() =>
      expect(requests.at(-1)?.search).toBe("?limit=3&sort=name&sortDir=asc")
    );
  });

  it("asks for the next page once while it's loading", async () => {
    let release!: () => void;
    const { result, requests } = setup(async (url) => {
      // The second page waits until the test releases it.
      if (url.searchParams.has("cursor"))
        await new Promise<void>((resolve) => (release = resolve));
      return twoPages(url);
    });
    await waitFor(() => expect(result.current.data).toHaveLength(3));
    act(() => result.current.loadMore());
    await waitFor(() => expect(requests).toHaveLength(2));

    // Scroll events keep asking while the next page is still loading.
    act(() => result.current.loadMore());
    act(() => release());

    await waitFor(() => expect(result.current.data).toHaveLength(5));
    expect(requests).toHaveLength(2);
  });

  it("asks for the next page once when asked twice in one tick", async () => {
    const { result, requests } = setup();
    await waitFor(() => expect(result.current.data).toHaveLength(3));

    // No re-render between the two calls, so neither sees the other's request.
    act(() => {
      result.current.loadMore();
      result.current.loadMore();
    });

    await waitFor(() => expect(result.current.data).toHaveLength(5));
    expect(requests).toHaveLength(2);
  });

  describe("includeTotal", () => {
    it("asks the first page for the total and returns it", async () => {
      const requests = serve("/rows", (url) => ({
        ...twoPages(url),
        ...(url.searchParams.has("includeTotal") && { total: 5 }),
      }));
      const { result } = renderHook(
        () =>
          useInfiniteCursor<Row>({
            axiosInstance: api(),
            endpoint: "/rows",
            queryKey: "rows",
            initialLimit: 3,
            includeTotal: true,
          }),
        { wrapper: createWrapper() }
      );
      await waitFor(() => expect(result.current.data).toHaveLength(3));

      act(() => result.current.loadMore());

      await waitFor(() => expect(result.current.data).toHaveLength(5));
      expect(requests.map((url) => url.search)).toEqual([
        "?limit=3&includeTotal=true",
        "?limit=3&cursor=p2",
      ]);
      expect(result.current.total).toBe(5);
    });

    it("has no total without it", async () => {
      const { result } = setup();

      await waitFor(() => expect(result.current.data).toHaveLength(3));

      expect(result.current.total).toBeUndefined();
    });
  });

  describe("includeArchived", () => {
    it("lifts the Archived filter to its own includeArchived parameter", async () => {
      const { result, requests } = setup();
      await waitFor(() => expect(result.current.data).toHaveLength(3));

      act(() =>
        result.current.onQueryChange(
          "limit=3&filter%5BincludeArchived%5D=true&filter%5BincludeArchived_op%5D=equals"
        )
      );

      await waitFor(() =>
        expect(requests.at(-1)?.search).toBe("?limit=3&includeArchived=true")
      );
    });

    it("leaves it out when archived rows aren't asked for", async () => {
      const { result, requests } = setup();
      await waitFor(() => expect(result.current.data).toHaveLength(3));

      act(() =>
        result.current.onQueryChange(
          "limit=3&sort=name&filter%5BincludeArchived%5D=false"
        )
      );

      await waitFor(() =>
        expect(requests.at(-1)?.search).toBe("?limit=3&sort=name")
      );
    });
  });

  describe("when a request fails", () => {
    it.each([
      [
        "an error status",
        () => HttpResponse.json(null, { status: 500 }),
        "Request failed with status code 500",
      ],
      ["a network failure", () => HttpResponse.error(), "Network Error"],
    ])("reports %s as its error", async (_, respond, message) => {
      const { result } = setup(respond);

      await waitFor(() => expect(result.current.error?.message).toBe(message));
    });

    it("offers no more pages after a failed first page", async () => {
      const { result } = setup(() => HttpResponse.json(null, { status: 500 }));

      await waitFor(() => expect(result.current.error).not.toBeNull());
      expect(result.current.hasMore).toBe(false);
    });

    it("keeps its rows and offers no more pages after a failed next page", async () => {
      const { result } = setup((url) =>
        url.searchParams.get("cursor") === "p2"
          ? HttpResponse.json(null, { status: 500 })
          : twoPages(url)
      );
      await waitFor(() => expect(result.current.data).toHaveLength(3));

      act(() => result.current.loadMore());

      await waitFor(() => expect(result.current.error).not.toBeNull());
      expect(result.current.data).toHaveLength(3);
      expect(result.current.hasMore).toBe(false);
    });

    it("retries a failed next page on loadMore, keeping the first", async () => {
      let failing = true;
      const { result, requests } = setup((url) =>
        failing && url.searchParams.has("cursor")
          ? HttpResponse.json(null, { status: 500 })
          : twoPages(url)
      );
      await waitFor(() => expect(result.current.data).toHaveLength(3));
      act(() => result.current.loadMore());
      await waitFor(() => expect(result.current.error).not.toBeNull());
      failing = false;

      act(() => result.current.loadMore());

      await waitFor(() => expect(result.current.data).toHaveLength(5));
      expect(result.current.error).toBeNull();
      expect(requests.map((url) => url.search)).toEqual([
        "?limit=3",
        "?limit=3&cursor=p2",
        "?limit=3&cursor=p2",
      ]);
    });

    it("retries a failed reload on loadMore", async () => {
      let failing = false;
      const { result, requests } = setup((url) =>
        failing ? HttpResponse.json(null, { status: 500 }) : twoPages(url)
      );
      await waitFor(() => expect(result.current.data).toHaveLength(3));
      failing = true;
      act(() => result.current.reload());
      await waitFor(() => expect(result.current.error).not.toBeNull());
      failing = false;

      act(() => result.current.loadMore());

      await waitFor(() => expect(result.current.error).toBeNull());
      expect(requests.at(-1)?.search).toBe("?limit=3");
      expect(result.current.hasMore).toBe(true);
    });

    it("clears the error once a reload succeeds", async () => {
      let failing = true;
      const { result } = setup((url) =>
        failing ? HttpResponse.json(null, { status: 500 }) : twoPages(url)
      );
      await waitFor(() => expect(result.current.error).not.toBeNull());
      failing = false;

      act(() => result.current.reload());

      await waitFor(() => expect(result.current.data).toHaveLength(3));
      expect(result.current.error).toBeNull();
    });
  });
});
