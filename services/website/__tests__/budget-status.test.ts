import { describe, test, expect } from "bun:test";
import { getDefaultStatus, calculateNewStatus } from "../src/lib/budget-status";

describe("getDefaultStatus", () => {
  test("returns 'pending' when no amount provided", () => {
    expect(getDefaultStatus()).toBe("pending");
  });

  test("returns 'pending' when amount is 0", () => {
    expect(getDefaultStatus(0)).toBe("pending");
  });

  test("returns 'to_pay' when amount is positive", () => {
    expect(getDefaultStatus(100)).toBe("to_pay");
  });
});

describe("calculateNewStatus", () => {
  test("returns 'paid' when totalPaid equals totalAmount", () => {
    expect(calculateNewStatus(100, 100, null)).toBe("paid");
  });

  test("returns 'deposit_paid' when no deposit set and totalPaid > 0", () => {
    expect(calculateNewStatus(50, 100, null)).toBe("deposit_paid");
  });

  test("returns null when no deposit set and totalPaid is 0", () => {
    expect(calculateNewStatus(0, 100, null)).toBeNull();
  });

  test("returns 'deposit_paid' when totalPaid meets deposit threshold", () => {
    expect(calculateNewStatus(50, 100, 50)).toBe("deposit_paid");
  });

  test("returns null when totalPaid is below deposit threshold", () => {
    expect(calculateNewStatus(30, 100, 50)).toBeNull();
  });

  test("returns 'paid' when fully paid even with deposit set", () => {
    expect(calculateNewStatus(100, 100, 50)).toBe("paid");
  });

  test("returns null when totalAmount is null and no payments", () => {
    expect(calculateNewStatus(0, null, null)).toBeNull();
  });
});
