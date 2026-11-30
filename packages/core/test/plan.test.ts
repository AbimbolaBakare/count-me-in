import { describe, expect, it } from "vitest";
import {
  canJoin,
  canTransition,
  answerState,
  checkAnswers,
  mergeAnswers,
  visibleAnswers,
  createPlanInput,
  enumerateDates,
  generateLinkToken,
  generateShareCode,
  isTimeZone,
  rateWindowStart,
  remainingWindow,
  summarizeConstraints,
  todayIn,
  validateDateWindow,
} from "../src";

describe("plan status", () => {
  it("allows collecting → voting → locked, voting back to collecting, and locking straight from collecting", () => {
    expect(canTransition("collecting", "voting")).toBe(true);
    expect(canTransition("voting", "locked")).toBe(true);
    expect(canTransition("voting", "collecting")).toBe(true);
  });
  it("never leaves locked", () => {
    expect(canTransition("locked", "voting")).toBe(false);
    expect(canTransition("locked", "collecting")).toBe(false);
    expect(canTransition("collecting", "locked")).toBe(true);
  });
});

describe("date window", () => {
  it("enumerates inclusive ranges across month ends", () => {
    expect(enumerateDates({ start: "2026-11-29", end: "2026-12-02" })).toEqual([
      "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02",
    ]);
  });
  it("rejects reversed and over-long windows", () => {
    expect(validateDateWindow({ start: "2026-12-10", end: "2026-12-01" })).toMatch(/after/);
    expect(validateDateWindow({ start: "2026-01-01", end: "2026-12-31" })).toMatch(/days or fewer/);
    expect(validateDateWindow({ start: "2026-12-01", end: "2026-12-01" })).toBeNull();
  });
  it("is enforced by createPlanInput", () => {
    const result = createPlanInput.safeParse({
      type: "hangout", title: "Friday", dateWindowStart: "2026-12-10", dateWindowEnd: "2026-12-01", organiserName: "Ava",
      currency: "USD", timeZone: "America/New_York",
    });
    expect(result.success).toBe(false);
  });

  it("normalises currency and defaults a missing time zone to UTC", () => {
    const result = createPlanInput.parse({
      type: "trip", title: "Bali", dateWindowStart: "2030-12-01", dateWindowEnd: "2030-12-10", organiserName: "Ava",
      currency: "gbp", timeZone: "",
    });
    expect(result).toMatchObject({ currency: "GBP", timeZone: "UTC" });
    expect(createPlanInput.safeParse({ ...result, currency: "XYZ" }).success).toBe(false);
  });
});

describe("summarizeConstraints", () => {
  it("handles empty input", () => {
    expect(summarizeConstraints([])).toEqual({ responded: 0, budget: null, noGos: [] });
  });
  it("summarises budgets and merges no-gos case-insensitively", () => {
    const s = summarizeConstraints([
      { participantId: "a", availableDates: [], budgetMinor: 1_000_000, noGos: ["Clubs", "clubs"] },
      { participantId: "b", availableDates: [], budgetMinor: 3_000_000, noGos: ["clubs ", "Seafood"] },
      { participantId: "c", availableDates: [], budgetMinor: null, noGos: [] },
    ]);
    expect(s.budget).toEqual({ lowestMinor: 1_000_000, medianMinor: 2_000_000, withoutBudget: 1 });
    expect(s.noGos).toEqual([{ text: "Clubs", count: 2 }, { text: "Seafood", count: 1 }]);
  });
});

describe("tokens", () => {
  it("are the right shape and don't repeat", () => {
    const tokens = new Set(Array.from({ length: 1000 }, generateLinkToken));
    expect(tokens.size).toBe(1000);
    for (const t of tokens) expect(t).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(generateShareCode()).toMatch(/^[a-km-np-z2-9]{10}$/);
  });
});

describe("constraint helpers", () => {
  it("parseNoGos splits, trims and de-duplicates", async () => {
    const { parseNoGos } = await import("../src");
    expect(parseNoGos("Clubs, seafood\n clubs ;; far from Lekki")).toEqual(["Clubs", "seafood", "far from Lekki"]);
    expect(parseNoGos("  ")).toEqual([]);
  });
  it("validateAvailableDates rejects dates outside the window", async () => {
    const { validateAvailableDates } = await import("../src");
    const w = { start: "2026-12-01", end: "2026-12-07" };
    expect(validateAvailableDates(["2026-12-01", "2026-12-07"], w)).toBeNull();
    expect(validateAvailableDates(["2026-12-08"], w)).not.toBeNull();
  });
  it("canEditConstraints is false only once locked", async () => {
    const { canEditConstraints } = await import("../src");
    expect(canEditConstraints("collecting")).toBe(true);
    expect(canEditConstraints("voting")).toBe(true);
    expect(canEditConstraints("locked")).toBe(false);
  });
});

describe("todayIn", () => {
  const now = new Date("2026-11-17T23:30:00Z");
  it("gives the local calendar date in each zone", () => {
    expect(todayIn("UTC", now)).toBe("2026-11-17");
    expect(todayIn("Africa/Lagos", now)).toBe("2026-11-18");
    expect(todayIn("America/Los_Angeles", now)).toBe("2026-11-17");
    expect(todayIn("Pacific/Kiritimati", new Date("2026-11-17T10:30:00Z"))).toBe("2026-11-18");
  });

  it("validates zones", () => {
    expect(isTimeZone("Europe/London")).toBe(true);
    expect(isTimeZone("Mars/Olympus")).toBe(false);
  });
});

describe("createPlanInput dates", () => {
  it("rejects a window that starts before today in the plan's zone", () => {
    const base = { type: "hangout", title: "Old", organiserName: "Ava", currency: "USD", timeZone: "UTC" };
    const past = createPlanInput.safeParse({ ...base, dateWindowStart: "2020-01-01", dateWindowEnd: "2020-01-05" });
    expect(past.success).toBe(false);
  });
});

describe("canJoin", () => {
  it("allows joining until the plan is locked", () => {
    expect(canJoin("collecting")).toBe(true);
    expect(canJoin("voting")).toBe(true);
    expect(canJoin("locked")).toBe(false);
  });
});

describe("remainingWindow", () => {
  const window = { start: "2026-12-05", end: "2026-12-20" };
  it("clips the start to today", () => {
    expect(remainingWindow(window, "2026-12-10")).toEqual({ start: "2026-12-10", end: "2026-12-20" });
    expect(remainingWindow(window, "2026-11-01")).toEqual(window);
    expect(remainingWindow(window, "2026-12-20")).toEqual({ start: "2026-12-20", end: "2026-12-20" });
  });
  it("is null once the window has passed", () => {
    expect(remainingWindow(window, "2026-12-21")).toBeNull();
  });
});

describe("checkAnswers", () => {
  const plan = { status: "collecting" as const, dateWindowStart: "2026-12-05", dateWindowEnd: "2026-12-20" };
  const answers = { availableDates: ["2026-12-12", "2026-12-12", "2026-12-08"], budgetMinor: 100, noGos: ["Clubs", "clubs"], notes: "" };

  it("normalises valid answers", () => {
    expect(checkAnswers(answers, plan, "2026-12-01")).toEqual({
      ok: true,
      answers: { availableDates: ["2026-12-08", "2026-12-12"], budgetMinor: 100, noGos: ["Clubs"], notes: "" },
    });
  });

  it("rejects dates that have passed", () => {
    const r = checkAnswers(answers, plan, "2026-12-10");
    expect(r).toMatchObject({ ok: false, fieldErrors: { availableDates: [expect.any(String)] } });
  });

  it("rejects everything once the window is over, but allows clearing dates", () => {
    expect(checkAnswers(answers, plan, "2027-01-01").ok).toBe(false);
    expect(checkAnswers({ ...answers, availableDates: [] }, plan, "2027-01-01").ok).toBe(true);
  });

  it("explains schema errors and refuses locked plans", () => {
    const tooLong = checkAnswers({ ...answers, noGos: ["x".repeat(61)] }, plan, "2026-12-01");
    expect(tooLong).toMatchObject({ ok: false, message: expect.stringContaining("60 characters") });
    expect(checkAnswers(answers, { ...plan, status: "locked" }, "2026-12-01").ok).toBe(false);
  });
});

describe("createPlanInput without a time zone", () => {
  it("accepts a start that is still today somewhere, and stores UTC", () => {
    const base = { type: "hangout", title: "Late", organiserName: "Ava", currency: "USD", timeZone: "" };
    const now = todayIn("Etc/GMT+12");
    const r = createPlanInput.parse({ ...base, dateWindowStart: now, dateWindowEnd: now });
    expect(r.timeZone).toBe("UTC");
  });
});

describe("rateWindowStart", () => {
  it("buckets times into fixed windows", () => {
    const t = new Date("2026-11-17T10:42:13Z");
    expect(rateWindowStart(t, 3600).toISOString()).toBe("2026-11-17T10:00:00.000Z");
    expect(rateWindowStart(t, 86400).toISOString()).toBe("2026-11-17T00:00:00.000Z");
  });
});

describe("answerState", () => {
  const plan = { status: "collecting" as const, dateWindowStart: "2026-12-05", dateWindowEnd: "2026-12-20" };
  it("is open with the remaining window, passed after the end, locked when locked", () => {
    expect(answerState(plan, "2026-12-10")).toEqual({ kind: "open", window: { start: "2026-12-10", end: "2026-12-20" }, closesOn: null });
    expect(answerState(plan, "2026-12-21")).toEqual({ kind: "passed" });
    expect(answerState({ ...plan, status: "locked" }, "2026-12-10")).toEqual({ kind: "locked" });
  });
});

describe("mergeAnswers", () => {
  const plan = { status: "collecting" as const, dateWindowStart: "2026-12-05", dateWindowEnd: "2026-12-20" };
  const saved = { availableDates: ["2026-12-06", "2026-12-19"], budgetMinor: 500, noGos: ["clubs"], notes: "hi" };
  it("keeps omitted fields and drops saved dates that have passed", () => {
    expect(mergeAnswers(saved, { budgetMinor: 900 }, plan, "2026-12-10")).toEqual({
      ok: true,
      answers: { availableDates: ["2026-12-19"], budgetMinor: 900, noGos: ["clubs"], notes: "hi" },
    });
  });
  it("clears the budget with null and starts empty without saved answers", () => {
    expect(mergeAnswers(saved, { budgetMinor: null }, plan, "2026-12-01")).toMatchObject({ answers: { budgetMinor: null } });
    expect(mergeAnswers(null, { noGos: [" a ", ""] }, plan, "2026-12-01")).toEqual({
      ok: true,
      answers: { availableDates: [], budgetMinor: null, noGos: ["a"], notes: "" },
    });
  });
});

describe("visibleAnswers", () => {
  const answers = [
    { participantId: "a", availableDates: [], budgetMinor: 100, noGos: [] },
    { participantId: "b", availableDates: [], budgetMinor: 200, noGos: [] },
  ];
  it("hides other people's budgets from friends but not from the organiser", () => {
    expect(visibleAnswers(answers, { participantId: "a", isOrganiser: false }).map((x) => x.budgetMinor)).toEqual([100, null]);
    expect(visibleAnswers(answers, { participantId: "a", isOrganiser: true }).map((x) => x.budgetMinor)).toEqual([100, 200]);
  });
});
