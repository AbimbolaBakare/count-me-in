import { describe, expect, it } from "vitest";
import { findCommonDates, type ParticipantConstraints } from "../src";

const p = (id: string, dates: string[], budgetMinor: number | null = null): ParticipantConstraints => ({
  participantId: id,
  availableDates: dates,
  budgetMinor,
  noGos: [],
});

describe("findCommonDates", () => {
  it("returns nothing for empty input", () => {
    expect(findCommonDates([])).toEqual([]);
  });

  it("with one person, every date they picked is a date for everyone", () => {
    const result = findCommonDates([p("a", ["2026-12-12", "2026-12-05"])]);
    expect(result).toEqual([
      { date: "2026-12-05", available: ["a"], unavailable: [], count: 1, everyone: true },
      { date: "2026-12-12", available: ["a"], unavailable: [], count: 1, everyone: true },
    ]);
  });

  it("finds the date everyone can make", () => {
    const result = findCommonDates([
      p("a", ["2026-12-05", "2026-12-06"]),
      p("b", ["2026-12-06", "2026-12-07"]),
      p("c", ["2026-12-06"]),
    ]);
    expect(result[0]).toEqual({ date: "2026-12-06", available: ["a", "b", "c"], unavailable: [], count: 3, everyone: true });
    expect(result.filter((r) => r.everyone)).toHaveLength(1);
  });

  it("when nobody overlaps, ranks single-person dates and flags none as everyone", () => {
    const result = findCommonDates([p("a", ["2026-12-05"]), p("b", ["2026-12-06"])]);
    expect(result.map((r) => r.date)).toEqual(["2026-12-05", "2026-12-06"]);
    expect(result.every((r) => r.count === 1 && !r.everyone)).toBe(true);
  });

  it("falls back to the date most people can make", () => {
    const result = findCommonDates([
      p("a", ["2026-12-05", "2026-12-06"]),
      p("b", ["2026-12-06"]),
      p("c", ["2026-12-05", "2026-12-06"]),
      p("d", ["2026-12-20"]),
    ]);
    expect(result[0]).toMatchObject({ date: "2026-12-06", count: 3, everyone: false });
  });

  it("counts a participant with no dates toward the total", () => {
    const result = findCommonDates([p("a", ["2026-12-05"]), p("b", [])]);
    expect(result).toEqual([{ date: "2026-12-05", available: ["a"], unavailable: ["b"], count: 1, everyone: false }]);
  });

  it("returns empty when everyone answered but nobody picked a date", () => {
    expect(findCommonDates([p("a", []), p("b", [])])).toEqual([]);
  });

  it("breaks ties by earliest date", () => {
    const result = findCommonDates([p("a", ["2026-12-20", "2026-12-05", "2026-12-12"])]);
    expect(result.map((r) => r.date)).toEqual(["2026-12-05", "2026-12-12", "2026-12-20"]);
  });

  it("ignores duplicate dates from the same person", () => {
    const result = findCommonDates([p("a", ["2026-12-05", "2026-12-05"]), p("b", ["2026-12-05"])]);
    expect(result).toEqual([{ date: "2026-12-05", available: ["a", "b"], unavailable: [], count: 2, everyone: true }]);
  });

  it("drops dates outside the window, inclusive at both ends", () => {
    const result = findCommonDates(
      [p("a", ["2026-11-30", "2026-12-01", "2026-12-10", "2026-12-11"])],
      { window: { start: "2026-12-01", end: "2026-12-10" } },
    );
    expect(result.map((r) => r.date)).toEqual(["2026-12-01", "2026-12-10"]);
  });

  it("applies a limit", () => {
    const result = findCommonDates([p("a", ["2026-12-01", "2026-12-02", "2026-12-03"])], { limit: 2 });
    expect(result).toHaveLength(2);
  });

  it("rejects malformed dates", () => {
    expect(() => findCommonDates([p("a", ["2026-02-30"])])).toThrow(RangeError);
    expect(() => findCommonDates([p("a", ["5 Dec"])])).toThrow(RangeError);
  });
});
