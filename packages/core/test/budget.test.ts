import { describe, expect, it } from "vitest";
import { checkBudgetFit, type ParticipantConstraints } from "../src";

const p = (id: string, budgetMinor: number | null): ParticipantConstraints => ({
  participantId: id,
  availableDates: [],
  budgetMinor,
  noGos: [],
});

describe("checkBudgetFit", () => {
  it("fits trivially with no participants", () => {
    expect(checkBudgetFit(1_500_000, [])).toEqual({ fits: true, within: [], over: [] });
  });

  it("fits when cost equals budget exactly", () => {
    expect(checkBudgetFit(1_500_000, [p("a", 1_500_000)]).fits).toBe(true);
  });

  it("treats a missing budget as fitting", () => {
    expect(checkBudgetFit(10_000_000, [p("a", null)])).toEqual({ fits: true, within: ["a"], over: [] });
  });

  it("reports who is over and by how much", () => {
    const result = checkBudgetFit(2_000_000, [p("a", 2_500_000), p("b", 1_500_000), p("c", null)]);
    expect(result).toEqual({
      fits: false,
      within: ["a", "c"],
      over: [{ participantId: "b", budgetMinor: 1_500_000, shortByMinor: 500_000 }],
    });
  });

  it("a free option fits everyone, including a zero budget", () => {
    expect(checkBudgetFit(0, [p("a", 0), p("b", 100)]).fits).toBe(true);
  });

  it("rejects fractional, negative and non-finite costs", () => {
    expect(() => checkBudgetFit(150.5, [])).toThrow(RangeError);
    expect(() => checkBudgetFit(-1, [])).toThrow(RangeError);
    expect(() => checkBudgetFit(Number.NaN, [])).toThrow(RangeError);
  });
});
