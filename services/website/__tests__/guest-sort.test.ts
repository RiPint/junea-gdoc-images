import { describe, test, expect } from "bun:test";
import {
  parseGuestSortFromParams,
  parseGuestFiltersFromParams,
  sortGuests,
  type ExtendedGuest,
  type GuestSortConfig,
} from "../src/hooks/use-guests";

function makeGuest(overrides: Partial<ExtendedGuest> = {}): ExtendedGuest {
  return {
    id: "test-1",
    name: "Test Guest",
    weddingId: 1,
    attendanceStatus: "created",
    telephone: null,
    address: null,
    table: null,
    menuId: null,
    categoryId: null,
    contact: null,
    plusOneName: null,
    parentGuestId: null,
    isChild: false,
    age: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    ...overrides,
  };
}

describe("parseGuestSortFromParams", () => {
  test("returns sort config for valid sort key", () => {
    const params = new URLSearchParams("sort=name");
    expect(parseGuestSortFromParams(params)).toEqual({
      key: "name",
      direction: "asc",
    });
  });

  test("returns desc direction when order=desc", () => {
    const params = new URLSearchParams("sort=menu&order=desc");
    expect(parseGuestSortFromParams(params)).toEqual({
      key: "menu",
      direction: "desc",
    });
  });

  test("returns null for invalid sort key", () => {
    const params = new URLSearchParams("sort=invalid");
    expect(parseGuestSortFromParams(params)).toBeNull();
  });

  test("returns null when no params provided", () => {
    const params = new URLSearchParams();
    expect(parseGuestSortFromParams(params)).toBeNull();
  });

  test("accepts all 6 valid sort keys", () => {
    const validKeys = ["name", "attendanceStatus", "menu", "address", "category", "table"];
    for (const key of validKeys) {
      const params = new URLSearchParams(`sort=${key}`);
      const result = parseGuestSortFromParams(params);
      expect(result).not.toBeNull();
      expect(result!.key).toBe(key);
    }
  });
});

describe("parseGuestFiltersFromParams", () => {
  test("parses comma-separated status values", () => {
    const params = new URLSearchParams("status=created,confirmed");
    expect(parseGuestFiltersFromParams(params)).toEqual({
      status: ["created", "confirmed"],
      menu: [],
    });
  });

  test("parses both status and menu params", () => {
    const params = new URLSearchParams("status=created&menu=vegan,normal");
    expect(parseGuestFiltersFromParams(params)).toEqual({
      status: ["created"],
      menu: ["vegan", "normal"],
    });
  });

  test("returns empty arrays when no params provided", () => {
    const params = new URLSearchParams();
    expect(parseGuestFiltersFromParams(params)).toEqual({
      status: [],
      menu: [],
    });
  });

  test("filters out empty strings from trailing comma", () => {
    const params = new URLSearchParams("status=created,");
    expect(parseGuestFiltersFromParams(params)).toEqual({
      status: ["created"],
      menu: [],
    });
  });
});

describe("sortGuests", () => {
  test("returns same array when sortConfig is null", () => {
    const guests = [makeGuest({ name: "B" }), makeGuest({ name: "A" })];
    const result = sortGuests(guests, null);
    expect(result).toBe(guests);
  });

  test("sorts by name ascending", () => {
    const guests = [
      makeGuest({ id: "1", name: "Charlie" }),
      makeGuest({ id: "2", name: "Alice" }),
      makeGuest({ id: "3", name: "Bob" }),
    ];
    const sorted = sortGuests(guests, { key: "name", direction: "asc" });
    expect(sorted.map((g) => g.name)).toEqual(["Alice", "Bob", "Charlie"]);
  });

  test("sorts by name descending", () => {
    const guests = [
      makeGuest({ id: "1", name: "Alice" }),
      makeGuest({ id: "2", name: "Charlie" }),
      makeGuest({ id: "3", name: "Bob" }),
    ];
    const sorted = sortGuests(guests, { key: "name", direction: "desc" });
    expect(sorted.map((g) => g.name)).toEqual(["Charlie", "Bob", "Alice"]);
  });

  test("sorts by menu name with null handling (nulls first in asc)", () => {
    const guests = [
      makeGuest({ id: "1", name: "A", menu: { id: "m1", name: "Vegan" } }),
      makeGuest({ id: "2", name: "B", menu: undefined }),
      makeGuest({ id: "3", name: "C", menu: { id: "m2", name: "Normal" } }),
    ];
    const sorted = sortGuests(guests, { key: "menu", direction: "asc" });
    expect(sorted.map((g) => g.menu?.name ?? null)).toEqual([null, "Normal", "Vegan"]);
  });

  test("sorts by category name with null handling", () => {
    const guests = [
      makeGuest({ id: "1", name: "A", category: { name: "Family" } }),
      makeGuest({ id: "2", name: "B", category: undefined }),
      makeGuest({ id: "3", name: "C", category: { name: "Colleagues" } }),
    ];
    const sortedAsc = sortGuests(guests, { key: "category", direction: "asc" });
    expect(sortedAsc.map((g) => g.category?.name ?? null)).toEqual([null, "Colleagues", "Family"]);

    const sortedDesc = sortGuests(guests, { key: "category", direction: "desc" });
    expect(sortedDesc.map((g) => g.category?.name ?? null)).toEqual(["Family", "Colleagues", null]);
  });

  test("sorts by attendanceStatus", () => {
    const guests = [
      makeGuest({ id: "1", attendanceStatus: "rsvp_declined" }),
      makeGuest({ id: "2", attendanceStatus: "rsvp_accepted" }),
      makeGuest({ id: "3", attendanceStatus: "created" }),
    ];
    const sorted = sortGuests(guests, { key: "attendanceStatus", direction: "asc" });
    expect(sorted.map((g) => g.attendanceStatus)).toEqual(["created", "rsvp_accepted", "rsvp_declined"]);
  });

  test("returns a new array without mutating the original", () => {
    const guests = [
      makeGuest({ id: "1", name: "B" }),
      makeGuest({ id: "2", name: "A" }),
    ];
    const original = [...guests];
    const sorted = sortGuests(guests, { key: "name", direction: "asc" });
    expect(sorted).not.toBe(guests);
    expect(guests[0].name).toBe(original[0].name);
    expect(guests[1].name).toBe(original[1].name);
  });
});
