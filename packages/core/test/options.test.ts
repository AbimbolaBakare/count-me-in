import { describe, expect, it } from "vitest";
import { canAddOption, checkOption, formatOptionCost, MAX_OPTIONS, nonVoters, optionsBlocker, statusAfterOptionsChange, tallyVotes, voteBlocker, type PlanOption } from "../src";

const plan = { status: "voting" as const, dateWindowStart: "2026-12-05", dateWindowEnd: "2026-12-20" };
const today = "2026-11-20";
const organiser = { isOrganiser: true };
const friend = { isOrganiser: false };

describe("checkOption", () => {
  it("fills defaults and blanks an empty venue", () => {
    const out = checkOption({ title: " Suya night ", venue: "" }, plan, organiser, today, 0);
    expect(out).toEqual({
      ok: true,
      option: { title: "Suya night", description: "", date: null, venue: null, costPerPersonMinor: null },
    });
  });

  it("accepts a date inside the remaining window", () => {
    expect(checkOption({ title: "Beach", date: "2026-12-12" }, plan, organiser, today, 0).ok).toBe(true);
  });

  it("rejects dates outside the window or already passed", () => {
    expect(checkOption({ title: "Beach", date: "2026-12-25" }, plan, organiser, today, 0)).toMatchObject({
      ok: false,
      fieldErrors: { date: [expect.stringMatching(/between/)] },
    });
    expect(checkOption({ title: "Beach", date: "2026-12-06" }, plan, organiser, "2026-12-10", 0).ok).toBe(false);
    expect(checkOption({ title: "Beach", date: "2026-12-12" }, plan, organiser, "2026-12-21", 0)).toMatchObject({
      ok: false,
      message: expect.stringMatching(/passed/),
    });
  });

  it("allows an undated option after the window has passed", () => {
    expect(checkOption({ title: "Dinner" }, plan, organiser, "2026-12-21", 0).ok).toBe(true);
  });

  it("rejects a locked plan, a full plan, an empty title and negative costs", () => {
    expect(checkOption({ title: "x" }, { ...plan, status: "locked" }, organiser, today, 0)).toMatchObject({ ok: false, message: expect.stringMatching(/locked/) });
    expect(checkOption({ title: "x" }, plan, organiser, today, MAX_OPTIONS)).toMatchObject({ ok: false, message: expect.stringMatching(/up to/) });
    expect(checkOption({ title: "  " }, plan, organiser, today, 0)).toMatchObject({ ok: false, fieldErrors: { title: [expect.any(String)] } });
    expect(checkOption({ title: "x", costPerPersonMinor: -1 }, plan, organiser, today, 0).ok).toBe(false);
    expect(checkOption({ title: "x", costPerPersonMinor: 1.5 }, plan, organiser, today, 0).ok).toBe(false);
  });
});

describe("voteBlocker", () => {
  it("blocks locked plans either way and new votes on options whose date has passed", () => {
    expect(voteBlocker({ status: "locked" }, { date: null }, today, true)).toMatch(/locked/);
    expect(voteBlocker({ status: "locked" }, { date: null }, today, false)).toMatch(/locked/);
    expect(voteBlocker(plan, { date: "2026-12-05" }, "2026-12-06", true)).toMatch(/passed/);
    expect(voteBlocker(plan, { date: "2026-12-06" }, "2026-12-06", true)).toBeNull();
    expect(voteBlocker({ status: "collecting" }, { date: null }, today, true)).toBeNull();
  });
  it("still lets people take back a vote on a passed option", () => {
    expect(voteBlocker(plan, { date: "2026-12-05" }, "2026-12-06", false)).toBeNull();
  });
});

describe("optionsBlocker and canAddOption", () => {
  it("blocks friends and locked plans", () => {
    expect(optionsBlocker({ status: "voting" }, friend)).toMatch(/organiser/);
    expect(optionsBlocker({ status: "locked" }, organiser)).toMatch(/locked/);
    expect(optionsBlocker({ status: "voting" }, organiser)).toBeNull();
    expect(checkOption({ title: "x" }, plan, friend, today, 0)).toMatchObject({ ok: false, message: expect.stringMatching(/organiser/) });
  });
  it("stops adding at the option limit", () => {
    expect(canAddOption(plan, organiser, MAX_OPTIONS - 1)).toBe(true);
    expect(canAddOption(plan, organiser, MAX_OPTIONS)).toBe(false);
    expect(canAddOption(plan, friend, 0)).toBe(false);
  });
});

describe("formatOptionCost", () => {
  it("shows free, a per-person amount or nothing", () => {
    expect(formatOptionCost(0, "USD")).toBe("Free");
    expect(formatOptionCost(2_500, "USD")).toBe("$25 each");
    expect(formatOptionCost(null, "USD")).toBeNull();
  });
});

describe("nonVoters", () => {
  it("is empty with no options, and lists people with no votes otherwise", () => {
    expect(nonVoters([], ["p1"])).toEqual([]);
    const tallies = tallyVotes([{ id: "a", title: "a", description: "", date: null, venue: null, costPerPersonMinor: null }], [{ optionId: "a", participantId: "p1" }]);
    expect(nonVoters(tallies, ["p1", "p2"])).toEqual(["p2"]);
  });
});

describe("statusAfterOptionsChange", () => {
  it("moves to voting with the first option and back when the last goes", () => {
    expect(statusAfterOptionsChange("collecting", 1)).toBe("voting");
    expect(statusAfterOptionsChange("voting", 0)).toBe("collecting");
  });
  it("otherwise keeps the status, and never leaves locked", () => {
    expect(statusAfterOptionsChange("collecting", 0)).toBe("collecting");
    expect(statusAfterOptionsChange("voting", 3)).toBe("voting");
    expect(statusAfterOptionsChange("locked", 0)).toBe("locked");
  });
});

describe("tallyVotes", () => {
  const option = (id: string): PlanOption => ({ id, title: id, description: "", date: null, venue: null, costPerPersonMinor: null });
  const options = [option("a"), option("b"), option("c")];

  it("handles no options and no votes", () => {
    expect(tallyVotes([], [])).toEqual([]);
    expect(tallyVotes(options, []).map((t) => [t.option.id, t.leading])).toEqual([
      ["a", false],
      ["b", false],
      ["c", false],
    ]);
  });

  it("ranks by votes, keeps creation order on ties and marks every leader", () => {
    const out = tallyVotes(options, [
      { optionId: "c", participantId: "p1" },
      { optionId: "b", participantId: "p1" },
      { optionId: "c", participantId: "p2" },
      { optionId: "b", participantId: "p2" },
      { optionId: "a", participantId: "p3" },
    ]);
    expect(out.map((t) => [t.option.id, t.voterIds.length, t.leading])).toEqual([
      ["b", 2, true],
      ["c", 2, true],
      ["a", 1, false],
    ]);
  });

  it("ignores duplicate votes and votes for unknown options", () => {
    const out = tallyVotes([option("a")], [
      { optionId: "a", participantId: "p1" },
      { optionId: "a", participantId: "p1" },
      { optionId: "zzz", participantId: "p2" },
    ]);
    expect(out).toEqual([{ option: option("a"), voterIds: ["p1"], leading: true }]);
  });
});
