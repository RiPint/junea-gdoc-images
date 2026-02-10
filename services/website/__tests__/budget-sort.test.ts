import { describe, test, expect } from "bun:test";
import {
  parseBudgetSortFromParams,
  sortBudgetItems,
  type BudgetItem,
  type BudgetSortConfig,
} from "../src/hooks/use-budget";

function makeBudgetItem(overrides: Partial<BudgetItem> = {}): BudgetItem {
  return {
    id: "test-1",
    title: "Test Item",
    vendorId: null,
    vendor: null,
    depositAmount: null,
    currentAmount: 0,
    totalAmount: 100,
    status: "pending",
    percentage: 0,
    payments: [],
    ...overrides,
  };
}

describe("parseBudgetSortFromParams", () => {
  test("valid sort key returns config with asc default", () => {
    const params = new URLSearchParams("?sort=title");
    expect(parseBudgetSortFromParams(params)).toEqual({
      key: "title",
      direction: "asc",
    });
  });

  test("valid sort key with desc order", () => {
    const params = new URLSearchParams("?sort=amount&order=desc");
    expect(parseBudgetSortFromParams(params)).toEqual({
      key: "amount",
      direction: "desc",
    });
  });

  test("invalid sort key returns null", () => {
    const params = new URLSearchParams("?sort=invalid");
    expect(parseBudgetSortFromParams(params)).toBeNull();
  });

  test("no sort param returns null", () => {
    const params = new URLSearchParams();
    expect(parseBudgetSortFromParams(params)).toBeNull();
  });

  test("all 5 valid sort keys are accepted", () => {
    const validKeys = ["title", "vendor", "status", "amount", "progress"];
    for (const key of validKeys) {
      const params = new URLSearchParams(`?sort=${key}`);
      const result = parseBudgetSortFromParams(params);
      expect(result).toEqual({ key, direction: "asc" });
    }
  });
});

describe("sortBudgetItems", () => {
  test("null sortConfig returns items unchanged (same reference)", () => {
    const items = [makeBudgetItem({ title: "A" }), makeBudgetItem({ title: "B" })];
    const result = sortBudgetItems(items, null);
    expect(result).toBe(items);
  });

  test("sorts by title ascending", () => {
    const items = [
      makeBudgetItem({ title: "Cherry" }),
      makeBudgetItem({ title: "Apple" }),
      makeBudgetItem({ title: "Banana" }),
    ];
    const sorted = sortBudgetItems(items, { key: "title", direction: "asc" });
    expect(sorted.map((i) => i.title)).toEqual(["Apple", "Banana", "Cherry"]);
  });

  test("sorts by title descending", () => {
    const items = [
      makeBudgetItem({ title: "Apple" }),
      makeBudgetItem({ title: "Cherry" }),
      makeBudgetItem({ title: "Banana" }),
    ];
    const sorted = sortBudgetItems(items, { key: "title", direction: "desc" });
    expect(sorted.map((i) => i.title)).toEqual(["Cherry", "Banana", "Apple"]);
  });

  test("sorts by status priority ascending", () => {
    const items = [
      makeBudgetItem({ status: "paid" }),
      makeBudgetItem({ status: "pending" }),
      makeBudgetItem({ status: "deposit_paid" }),
      makeBudgetItem({ status: "to_pay" }),
    ];
    const sorted = sortBudgetItems(items, { key: "status", direction: "asc" });
    expect(sorted.map((i) => i.status)).toEqual([
      "pending",
      "to_pay",
      "deposit_paid",
      "paid",
    ]);
  });

  test("sorts by amount ascending", () => {
    const items = [
      makeBudgetItem({ currentAmount: 100 }),
      makeBudgetItem({ currentAmount: 0 }),
      makeBudgetItem({ currentAmount: 50 }),
    ];
    const sorted = sortBudgetItems(items, { key: "amount", direction: "asc" });
    expect(sorted.map((i) => i.currentAmount)).toEqual([0, 50, 100]);
  });

  test("sorts by progress ascending", () => {
    const items = [
      makeBudgetItem({ percentage: 100 }),
      makeBudgetItem({ percentage: 0 }),
      makeBudgetItem({ percentage: 50 }),
    ];
    const sorted = sortBudgetItems(items, { key: "progress", direction: "asc" });
    expect(sorted.map((i) => i.percentage)).toEqual([0, 50, 100]);
  });

  test("sorts by vendor name, null vendors sort to beginning", () => {
    const items = [
      makeBudgetItem({ vendor: { id: "v2", name: "Zebra Co", category: "other" } }),
      makeBudgetItem({ vendor: null }),
      makeBudgetItem({ vendor: { id: "v1", name: "Alpha Inc", category: "other" } }),
    ];
    const sorted = sortBudgetItems(items, { key: "vendor", direction: "asc" });
    expect(sorted.map((i) => i.vendor?.name ?? null)).toEqual([
      null,
      "Alpha Inc",
      "Zebra Co",
    ]);
  });

  test("returns new array (does not mutate original)", () => {
    const items = [
      makeBudgetItem({ title: "B" }),
      makeBudgetItem({ title: "A" }),
    ];
    const sorted = sortBudgetItems(items, { key: "title", direction: "asc" });
    expect(sorted).not.toBe(items);
    expect(items[0].title).toBe("B");
    expect(items[1].title).toBe("A");
  });
});
