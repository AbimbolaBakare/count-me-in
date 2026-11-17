import { describe, expect, it } from "vitest";
import { formatAmount, formatMoney, isCurrencyCode, majorToMinor, parseMoney } from "../src";

describe("parseMoney", () => {
  it.each([
    ["15000", "NGN", 1_500_000],
    ["15,000", "NGN", 1_500_000],
    ["₦15,000", "NGN", 1_500_000],
    [" 15 000 ", "NGN", 1_500_000],
    ["NGN 2500", "NGN", 250_000],
    ["ngn2500", "NGN", 250_000],
    ["99.5", "USD", 9_950],
    ["$99.05", "USD", 9_905],
    ["1,234.56", "USD", 123_456],
    ["1.234,56", "EUR", 123_456],
    ["€1.500", "EUR", 150_000],
    ["£40", "GBP", 4_000],
    ["5000", "JPY", 5_000],
    ["¥5,000", "JPY", 5_000],
    ["2,000", "KES", 200_000],
    ["1.250", "KWD", 1_250],
    ["1,250", "KWD", 1_250_000],
    ["1,234.500", "KWD", 1_234_500],
    ["0.500", "KWD", 500],
    ["1,50,000", "INR", 15_000_000],
    ["0", "USD", 0],
  ])("%s in %s → %d", (input, currency, minor) => {
    expect(parseMoney(input, currency)).toBe(minor);
  });

  it("returns null for empty input", () => {
    expect(parseMoney("  ", "USD")).toBeNull();
    expect(parseMoney("$", "USD")).toBeNull();
  });

  it.each([
    ["-5", "USD"],
    ["abc", "USD"],
    ["1e5", "USD"],
    ["20k", "NGN"],
    ["10.", "USD"],
    ["1.5", "JPY"],
    ["0.500", "USD"],
    ["0,750", "EUR"],
    ["01,000", "USD"],
  ])("rejects %s in %s", (input, currency) => {
    expect(() => parseMoney(input, currency)).toThrow(RangeError);
  });
});

describe("formatMoney", () => {
  it.each([
    [1_500_000, "NGN", "₦15,000"],
    [9_950, "USD", "$99.50"],
    [4_000, "GBP", "£40"],
    [5_000, "JPY", "¥5,000"],
  ])("%d %s → %s", (minor, currency, text) => {
    expect(formatMoney(minor, currency)).toBe(text);
  });
});

describe("formatAmount", () => {
  it("round-trips through parseMoney", () => {
    const cases = [[1_500_000, "NGN"], [9_950, "USD"], [5_000, "JPY"], [1_250, "KWD"], [1_234_500, "KWD"], [1_250_000, "KWD"]] as const;
    for (const [minor, currency] of cases) {
      expect(parseMoney(formatAmount(minor, currency), currency)).toBe(minor);
    }
  });
});

describe("majorToMinor", () => {
  it("scales by the currency's decimals", () => {
    expect(majorToMinor(20_000, "NGN")).toBe(2_000_000);
    expect(majorToMinor(5_000, "JPY")).toBe(5_000);
    expect(majorToMinor(12.5, "USD")).toBe(1_250);
  });

  it("rejects decimals the currency doesn't have", () => {
    expect(() => majorToMinor(1.5, "JPY")).toThrow(RangeError);
    expect(() => majorToMinor(-1, "USD")).toThrow(RangeError);
  });
});

describe("isCurrencyCode", () => {
  it("accepts ISO codes and rejects others", () => {
    expect(isCurrencyCode("NGN")).toBe(true);
    expect(isCurrencyCode("KES")).toBe(true);
    expect(isCurrencyCode("XYZ")).toBe(false);
    expect(isCurrencyCode("ngn")).toBe(false);
    expect(isCurrencyCode("BGN")).toBe(false);
    expect(isCurrencyCode("ADP")).toBe(false);
  });
});
