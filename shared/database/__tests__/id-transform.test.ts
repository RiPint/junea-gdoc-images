import { describe, test, expect } from "bun:test";
import {
  transformIds,
  transformIdsArray,
  transformGuestForResponse,
  transformBudgetItemForResponse,
  transformPaymentForResponse,
  transformPotForResponse,
  transformPotItemForResponse,
  transformContributionForResponse,
} from "../src/id-transform";
import { encodeId } from "../src/id-encoder";

describe("transformIds", () => {
  test("encodes id and preserves other fields", () => {
    const result = transformIds({ id: 1, name: "test" });
    expect(result.id).toBe(encodeId(1));
    expect(typeof result.id).toBe("string");
    expect(result.name).toBe("test");
  });
});

describe("transformIdsArray", () => {
  test("maps over array correctly", () => {
    const input = [
      { id: 1, name: "a" },
      { id: 2, name: "b" },
    ];
    const result = transformIdsArray(input);
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe(encodeId(1));
    expect(result[0].name).toBe("a");
    expect(result[1].id).toBe(encodeId(2));
    expect(result[1].name).toBe("b");
  });

  test("returns empty array for empty input", () => {
    const result = transformIdsArray([]);
    expect(result).toEqual([]);
  });
});

describe("transformGuestForResponse", () => {
  test("encodes id, menuId, and categoryId", () => {
    const result = transformGuestForResponse({
      id: 10,
      menuId: 20,
      categoryId: 30,
      menu: null,
      category: null,
    });
    expect(result.id).toBe(encodeId(10));
    expect(result.menuId).toBe(encodeId(20));
    expect(result.categoryId).toBe(encodeId(30));
  });

  test("handles null menuId and categoryId", () => {
    const result = transformGuestForResponse({
      id: 10,
      menuId: null,
      categoryId: null,
      menu: null,
      category: null,
    });
    expect(result.id).toBe(encodeId(10));
    expect(result.menuId).toBeNull();
    expect(result.categoryId).toBeNull();
  });

  test("transforms nested menu and category objects", () => {
    const result = transformGuestForResponse({
      id: 10,
      menuId: 20,
      categoryId: 30,
      menu: { id: 20, name: "Menu A" },
      category: { id: 30, name: "Category B" },
    });
    expect(result.menu).toEqual({ id: encodeId(20), name: "Menu A" });
    expect(result.category).toEqual({ id: encodeId(30), name: "Category B" });
  });
});

describe("transformBudgetItemForResponse", () => {
  test("encodes all IDs including payments array", () => {
    const result = transformBudgetItemForResponse({
      id: 5,
      vendorId: 10,
      vendor: { id: 10, name: "Vendor X", category: "Flowers" },
      payments: [
        { id: 100, budgetItemId: 5, amount: 500 },
        { id: 101, budgetItemId: 5, amount: 300 },
      ],
    });
    expect(result.id).toBe(encodeId(5));
    expect(result.vendorId).toBe(encodeId(10));
    expect(result.vendor).toEqual({
      id: encodeId(10),
      name: "Vendor X",
      category: "Flowers",
    });
    expect(result.payments).toHaveLength(2);
    expect(result.payments![0].id).toBe(encodeId(100));
    expect(result.payments![0].budgetItemId).toBe(encodeId(5));
    expect(result.payments![0].amount).toBe(500);
    expect(result.payments![1].id).toBe(encodeId(101));
    expect(result.payments![1].budgetItemId).toBe(encodeId(5));
  });

  test("handles null vendor and no payments", () => {
    const result = transformBudgetItemForResponse({
      id: 5,
      vendorId: null,
      vendor: null,
    });
    expect(result.id).toBe(encodeId(5));
    expect(result.vendorId).toBeNull();
    expect(result.vendor).toBeNull();
    expect(result.payments).toBeUndefined();
  });
});

describe("transformPaymentForResponse", () => {
  test("encodes id and budgetItemId", () => {
    const result = transformPaymentForResponse({
      id: 100,
      budgetItemId: 5,
      amount: 999,
    });
    expect(result.id).toBe(encodeId(100));
    expect(result.budgetItemId).toBe(encodeId(5));
    expect(result.amount).toBe(999);
  });
});

describe("transformPotForResponse", () => {
  test("encodes id, weddingId, and nested items", () => {
    const result = transformPotForResponse({
      id: 1,
      weddingId: 2,
      items: [
        { id: 10, potId: 1 },
        { id: 11, potId: 1 },
      ],
    });
    expect(result.id).toBe(encodeId(1));
    expect(result.weddingId).toBe(encodeId(2));
    expect(result.items).toHaveLength(2);
    expect(result.items![0].id).toBe(encodeId(10));
    expect(result.items![0].potId).toBe(encodeId(1));
    expect(result.items![1].id).toBe(encodeId(11));
    expect(result.items![1].potId).toBe(encodeId(1));
  });
});

describe("transformPotItemForResponse", () => {
  test("encodes id and potId", () => {
    const result = transformPotItemForResponse({ id: 10, potId: 1 });
    expect(result.id).toBe(encodeId(10));
    expect(result.potId).toBe(encodeId(1));
  });
});

describe("transformContributionForResponse", () => {
  test("handles null potItemId", () => {
    const result = transformContributionForResponse({
      id: 50,
      potId: 1,
      potItemId: null,
    });
    expect(result.id).toBe(encodeId(50));
    expect(result.potId).toBe(encodeId(1));
    expect(result.potItemId).toBeNull();
  });

  test("encodes potItemId when set", () => {
    const result = transformContributionForResponse({
      id: 50,
      potId: 1,
      potItemId: 10,
    });
    expect(result.id).toBe(encodeId(50));
    expect(result.potId).toBe(encodeId(1));
    expect(result.potItemId).toBe(encodeId(10));
  });
});
