import { describe, expect, it } from "vitest";
import { findCommonDates, presetWindow, registerGrid, spendTiers } from "../src";

describe("spendTiers", () => {
  it("needs at least two different prices", () => {
    expect(spendTiers([])).toEqual([]);
    expect(spendTiers([500, 500, null, 0])).toEqual([]);
  });
  it("gives cheap and treat for two prices, and a middle for three or more", () => {
    expect(spendTiers([900, 500]).map((t) => [t.tier, t.minor])).toEqual([["cheap", 500], ["treat", 900]]);
    expect(spendTiers([300, 900, 500, 700]).map((t) => [t.tier, t.minor])).toEqual([["cheap", 300], ["middle", 700], ["treat", 900]]);
  });
});

describe("registerGrid", () => {
  const people = [
    { id: "a", responded: true },
    { id: "b", responded: true },
    { id: "c", responded: false },
  ];
  const answers = [
    { participantId: "a", availableDates: ["2026-12-05", "2026-12-12"], budgetMinor: null, noGos: [] },
    { participantId: "b", availableDates: ["2026-12-12"], budgetMinor: null, noGos: [] },
  ];

  it("shows the best dates in order, highlights the top one and leaves non-responders blank", () => {
    const best = findCommonDates(answers, { window: { start: "2026-12-01", end: "2026-12-20" } });
    const grid = registerGrid(people, answers, best, 2);
    expect(grid.dates).toEqual(["2026-12-05", "2026-12-12"]);
    expect(grid.highlight).toBe(1);
    expect(grid.top?.everyone).toBe(true);
    expect(grid.rows.map((r) => r.free)).toEqual([[true, true], [false, true], [false, false]]);
  });

  it("is empty before anyone answers", () => {
    expect(registerGrid(people, [], [])).toMatchObject({ dates: [], highlight: null, top: null });
  });
});

describe("presetWindow", () => {
  it("finds this and next weekend from a weekday, a Saturday and a Sunday", () => {
    expect(presetWindow("this-weekend", "2026-11-25")).toEqual({ start: "2026-11-28", end: "2026-11-29" });
    expect(presetWindow("next-weekend", "2026-11-25")).toEqual({ start: "2026-12-05", end: "2026-12-06" });
    expect(presetWindow("this-weekend", "2026-11-28")).toEqual({ start: "2026-11-28", end: "2026-11-29" });
    expect(presetWindow("this-weekend", "2026-11-29")).toEqual({ start: "2026-11-29", end: "2026-11-29" });
    expect(presetWindow("next-weekend", "2026-11-29")).toEqual({ start: "2026-12-05", end: "2026-12-06" });
  });
  it("covers two weeks from today", () => {
    expect(presetWindow("two-weeks", "2026-12-25")).toEqual({ start: "2026-12-25", end: "2027-01-07" });
  });
});
