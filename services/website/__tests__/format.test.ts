import { describe, test, expect } from "bun:test";
import { formatCurrency } from "../src/lib/format";

describe("formatCurrency", () => {
  test("integer amount returns no decimals", () => {
    expect(formatCurrency(15, "fr")).toBe("15 €");
  });

  test("decimal amount uses French comma separator", () => {
    expect(formatCurrency(15.5, "fr")).toBe("15,5 €");
  });

  test("zero formats correctly", () => {
    expect(formatCurrency(0, "fr")).toBe("0 €");
  });

  test("large number uses French narrow no-break space as thousands separator", () => {
    const result = formatCurrency(1000, "fr");
    // French locale uses U+202F (narrow no-break space) as thousands separator
    expect(result).toBe("1\u202F000 €");
  });

  test("English locale uses dot as decimal separator", () => {
    expect(formatCurrency(15.5, "en")).toBe("15.5 €");
  });
});
