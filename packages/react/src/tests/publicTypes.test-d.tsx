import { describe, expectTypeOf, it } from "vitest";
import type { ComponentProps } from "react";
import type {
  Badge,
  Button,
  useInfiniteCursor,
  usePaginated,
} from "../index.js";
import {
  type InfiniteScrollMenu,
  type Size,
  type TableColumn,
  type Theme,
  type UseInfiniteReturn,
  type UsePaginatedReturn,
  type Variant,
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
});

describe("Theme", () => {
  it("names each token and rejects unknown ones", () => {
    expectTypeOf<{ light: { primaryColor: string } }>().toExtend<Theme>();
    expectTypeOf<{ light: { notAToken: string } }>().not.toExtend<Theme>();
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
  });

  it("usePaginated returns rows of the caller's type", () => {
    type Result = ReturnType<typeof usePaginated<Customer>>;
    expectTypeOf<Result>().toEqualTypeOf<UsePaginatedReturn<Customer>>();
    expectTypeOf<Result["data"]>().toEqualTypeOf<Customer[]>();
  });
});

describe("tables", () => {
  it("TableColumn and InfiniteScrollMenu keep their shapes", () => {
    expectTypeOf<TableColumn<Customer>["title"]>().toEqualTypeOf<string>();
    expectTypeOf<TableColumn<Customer>>().not.toBeAny();
    expectTypeOf<InfiniteScrollMenu["title"]>().toEqualTypeOf<string>();
    expectTypeOf<{ title: string }>().toExtend<InfiniteScrollMenu>();
  });
});
