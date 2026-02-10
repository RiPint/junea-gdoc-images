import { describe, test, expect } from "bun:test";
import {
  calculateFeesOnTop,
  calculateFeesIncluded,
} from "../src/lib/wha/commission";

function isRoundedTo2Decimals(value: number): boolean {
  return value === Math.round(value * 100) / 100;
}

describe("calculateFeesOnTop", () => {
  test("100€: netAmount equals contribution amount", () => {
    const result = calculateFeesOnTop(100);
    expect(result.netAmount).toBe(100);
  });

  test("100€: totalAmount = netAmount + totalFees", () => {
    const result = calculateFeesOnTop(100);
    expect(result.totalAmount).toBe(result.netAmount + result.totalFees);
  });

  test("100€: whaFee is fixed + percentage", () => {
    const result = calculateFeesOnTop(100);
    // 0.16 + 100 * 0.017 = 1.86
    expect(result.whaFee).toBe(1.86);
  });

  test("100€: juneaFee is 0.5% margin", () => {
    const result = calculateFeesOnTop(100);
    // 100 * 0.005 = 0.5
    expect(result.juneaFee).toBe(0.5);
  });

  test("0€: only fixed fee applies", () => {
    const result = calculateFeesOnTop(0);
    expect(result.whaFee).toBe(0.16);
    expect(result.juneaFee).toBe(0);
    expect(result.totalFees).toBe(0.16);
    expect(result.totalAmount).toBe(0.16);
    expect(result.netAmount).toBe(0);
  });

  test("1€: rounding is correct for small amounts", () => {
    const result = calculateFeesOnTop(1);
    // whaFee = round(0.16 + 1*0.017, 2) = round(0.177, 2) = 0.18
    expect(result.whaFee).toBe(0.18);
    // juneaFee = round(1*0.005, 2) = round(0.005, 2) = 0.01
    expect(result.juneaFee).toBe(0.01);
    expect(result.totalFees).toBe(0.19);
    expect(result.totalAmount).toBe(1.19);
    expect(result.netAmount).toBe(1);
  });

  test("10000€: values scale correctly for large amounts", () => {
    const result = calculateFeesOnTop(10000);
    // whaFee = round(0.16 + 10000*0.017, 2) = round(170.16, 2) = 170.16
    expect(result.whaFee).toBe(170.16);
    // juneaFee = round(10000*0.005, 2) = 50
    expect(result.juneaFee).toBe(50);
    expect(result.totalFees).toBe(220.16);
    expect(result.totalAmount).toBe(10220.16);
    expect(result.netAmount).toBe(10000);
  });
});

describe("calculateFeesIncluded", () => {
  test("100€: totalAmount equals input", () => {
    const result = calculateFeesIncluded(100);
    expect(result.totalAmount).toBe(100);
  });

  test("100€: netAmount + totalFees = totalAmount", () => {
    const result = calculateFeesIncluded(100);
    expect(result.netAmount + result.totalFees).toBe(result.totalAmount);
  });

  test("all values are rounded to 2 decimal places", () => {
    const amounts = [1, 7.77, 33.33, 100, 250.99, 10000];
    for (const amount of amounts) {
      const result = calculateFeesIncluded(amount);
      expect(isRoundedTo2Decimals(result.totalAmount)).toBe(true);
      expect(isRoundedTo2Decimals(result.netAmount)).toBe(true);
      expect(isRoundedTo2Decimals(result.whaFee)).toBe(true);
      expect(isRoundedTo2Decimals(result.juneaFee)).toBe(true);
      expect(isRoundedTo2Decimals(result.totalFees)).toBe(true);
    }
  });
});
