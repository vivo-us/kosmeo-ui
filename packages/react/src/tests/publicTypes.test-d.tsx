import { describe, expectTypeOf, it } from "vitest";
import type { ComponentProps } from "react";
import type {
  Badge,
  Button,
  DataTable,
  Dropdown,
  InfiniteScroll,
  Skeleton,
  useInfiniteCursor,
  usePaginated,
} from "../index.js";
import {
  type CursorPage,
  type DropdownItem,
  type InfiniteScrollMenu,
  type Size,
  type TableColumn,
  type Theme,
  type UseInfiniteReturn,
  type UsePaginatedReturn,
  type Variant,
  useTheme,
} from "../index.js";

interface Customer {
  id: string;
  name: string;
}

describe("shared types", () => {
  it("Variant and Size are closed unions", () => {
    expectTypeOf<Variant>().toEqualTypeOf<
      | "primary"
      | "secondary"
      | "light"
      | "danger"
      | "warning"
      | "success"
      | "custom"
      | "link"
    >();
    expectTypeOf<Size>().toEqualTypeOf<"sm" | "md" | "lg">();
  });

  it("components take them", () => {
    expectTypeOf<ComponentProps<typeof Button>["variant"]>().toEqualTypeOf<
      Variant | undefined
    >();
    expectTypeOf<ComponentProps<typeof Badge>>().not.toBeAny();
  });

  it("Skeleton takes the shared sizes, and a full width besides", () => {
    type Props = ComponentProps<typeof Skeleton>;
    expectTypeOf<Props["shape"]>().toEqualTypeOf<
      "text" | "circle" | "block" | undefined
    >();
    expectTypeOf<Props["size"]>().toEqualTypeOf<Size | undefined>();
    expectTypeOf<Props["width"]>().toEqualTypeOf<Size | "full" | undefined>();
  });

  it("Dropdown takes its actions as data, not children", () => {
    type Props = ComponentProps<typeof Dropdown>;
    expectTypeOf<Props["items"]>().toEqualTypeOf<DropdownItem[]>();
    expectTypeOf<Props>().not.toHaveProperty("children");
  });
});

describe("Theme", () => {
  it("names each token and rejects unknown ones", () => {
    expectTypeOf<{ light: { primaryColor: string } }>().toExtend<Theme>();
    expectTypeOf<{ light: { notAToken: string } }>().not.toExtend<Theme>();
  });

  it("useTheme gives the provider's theme, or undefined outside one", () => {
    expectTypeOf(useTheme).returns.toEqualTypeOf<Theme | undefined>();
  });
});

describe("list hooks", () => {
  it("useInfiniteCursor returns rows of the caller's type", () => {
    type Result = ReturnType<typeof useInfiniteCursor<Customer>>;
    expectTypeOf<Result>().toEqualTypeOf<UseInfiniteReturn<Customer>>();
    expectTypeOf<Result["data"]>().toEqualTypeOf<Customer[]>();
    expectTypeOf<Result["onQueryChange"]>().toEqualTypeOf<
      (queryString: string) => void
    >();
    expectTypeOf<Result["loadMore"]>().toEqualTypeOf<() => void>();
    expectTypeOf<Result["isLoadingMore"]>().toEqualTypeOf<boolean>();
  });

  it("usePaginated returns rows of the caller's type", () => {
    type Result = ReturnType<typeof usePaginated<Customer>>;
    expectTypeOf<Result>().toEqualTypeOf<UsePaginatedReturn<Customer>>();
    expectTypeOf<Result["data"]>().toEqualTypeOf<Customer[]>();
    expectTypeOf<Result["hasNextPage"]>().toEqualTypeOf<boolean>();
    expectTypeOf<Result["hasPreviousPage"]>().toEqualTypeOf<boolean>();
  });

  it("CursorPage is the standard's list response", () => {
    expectTypeOf<CursorPage<Customer>>().toEqualTypeOf<{
      data: Customer[];
      hasMore: boolean;
      limit: number;
      nextCursor: string | null;
      prevCursor: string | null;
      total?: number;
    }>();
  });
});

describe("tables", () => {
  it("TableColumn and InfiniteScrollMenu keep their shapes", () => {
    expectTypeOf<TableColumn<Customer>["title"]>().toEqualTypeOf<string>();
    expectTypeOf<TableColumn<Customer>>().not.toBeAny();
    expectTypeOf<InfiniteScrollMenu["title"]>().toEqualTypeOf<string>();
    expectTypeOf<{ title: string }>().toExtend<InfiniteScrollMenu>();
  });

  it("rowKey takes the caller's row type, and is optional", () => {
    type RowKey =
      ((row: Customer, index: number) => string | number) | undefined;
    expectTypeOf<
      ComponentProps<typeof DataTable<Customer>>["rowKey"]
    >().toEqualTypeOf<RowKey>();
    expectTypeOf<
      ComponentProps<typeof InfiniteScroll<Customer>>["rowKey"]
    >().toEqualTypeOf<RowKey>();
  });
});
