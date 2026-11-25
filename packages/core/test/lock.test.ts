import { describe, expect, it } from "vitest";
import { buildIcs, checkLock, isLockable, lockedDetails, zonedToUtc } from "../src";

const plan = { status: "voting" as const, dateWindowStart: "2026-12-05", dateWindowEnd: "2026-12-20" };
const today = "2026-11-20";
const organiser = { isOrganiser: true };
const OPTION = "11111111-1111-4111-8111-111111111111";
const options = [
  { id: OPTION, date: "2026-12-12" },
  { id: "22222222-2222-4222-8222-222222222222", date: null },
];

describe("checkLock", () => {
  it("locks a dated option on its own date, with an optional time", () => {
    expect(checkLock({ optionId: OPTION, date: "2026-12-12", time: "19:30" }, plan, organiser, today, options)).toEqual({
      ok: true,
      lock: { optionId: OPTION, date: "2026-12-12", time: "19:30" },
    });
  });

  it("locks an undated option or no option on any date left in the window", () => {
    expect(checkLock({ optionId: options[1]!.id, date: "2026-12-19" }, plan, organiser, today, options).ok).toBe(true);
    expect(checkLock({ date: "2026-12-06", time: "" }, { ...plan, status: "collecting" }, organiser, today, [])).toMatchObject({
      ok: true,
      lock: { optionId: null, time: null },
    });
  });

  it("refuses friends, locked plans and passed windows", () => {
    expect(checkLock({ date: "2026-12-12" }, plan, { isOrganiser: false }, today, options)).toMatchObject({ ok: false, message: expect.stringMatching(/organiser/) });
    expect(checkLock({ date: "2026-12-12" }, { ...plan, status: "locked" }, organiser, today, options)).toMatchObject({ ok: false, message: "This plan is already locked." });
    expect(checkLock({ date: "2026-12-12" }, plan, organiser, "2026-12-21", options)).toMatchObject({ ok: false, message: expect.stringMatching(/passed/) });
  });

  it("refuses dates outside what's left of the window, bad times and mismatched or missing options", () => {
    expect(checkLock({ date: "2026-12-25" }, plan, organiser, today, options)).toMatchObject({ ok: false, fieldErrors: { date: [expect.any(String)] } });
    expect(checkLock({ date: "2026-12-06" }, plan, organiser, "2026-12-10", options).ok).toBe(false);
    expect(checkLock({ date: "2026-12-12", time: "25:00" }, plan, organiser, today, options).ok).toBe(false);
    expect(checkLock({ optionId: OPTION, date: "2026-12-13" }, plan, organiser, today, options)).toMatchObject({ ok: false, message: expect.stringMatching(/option's own date/) });
    expect(checkLock({ optionId: "33333333-3333-4333-8333-333333333333", date: "2026-12-12" }, plan, organiser, today, options)).toMatchObject({ ok: false, message: expect.stringMatching(/removed/) });
  });
});

describe("isLockable and lockedDetails", () => {
  it("only offers undated options or ones dated in what's left of the window", () => {
    expect(isLockable({ date: null }, plan, today)).toBe(true);
    expect(isLockable({ date: "2026-12-12" }, plan, today)).toBe(true);
    expect(isLockable({ date: "2026-12-06" }, plan, "2026-12-10")).toBe(false);
    expect(isLockable({ date: null }, plan, "2026-12-21")).toBe(false);
  });

  it("resolves the final plan from the locked option, falling back to the plan", () => {
    const base = { title: "Tobi's 30th", area: "Lekki", lockedDate: "2026-12-12", lockedTime: "19:30", lockedOptionId: null };
    const option = { id: OPTION, title: "Rooftop dinner", description: "Bring a jacket", venue: null, costPerPersonMinor: 2_500_000 };
    expect(lockedDetails({ ...base, lockedDate: null }, [option])).toBeNull();
    expect(lockedDetails(base, [option])).toEqual({
      title: "Tobi's 30th", optionTitle: null, date: "2026-12-12", time: "19:30", place: "Lekki", costMinor: null, description: "",
    });
    expect(lockedDetails({ ...base, lockedOptionId: OPTION }, [option])).toMatchObject({
      title: "Rooftop dinner", optionTitle: "Rooftop dinner", place: "Lekki", costMinor: 2_500_000, description: "Bring a jacket",
    });
  });
});

describe("zonedToUtc", () => {
  it("converts a wall-clock time in the plan's zone, including across daylight saving", () => {
    expect(zonedToUtc("2026-12-26", "19:30", "Africa/Lagos").toISOString()).toBe("2026-12-26T18:30:00.000Z");
    expect(zonedToUtc("2026-07-04", "12:00", "America/New_York").toISOString()).toBe("2026-07-04T16:00:00.000Z");
    expect(zonedToUtc("2026-01-04", "12:00", "America/New_York").toISOString()).toBe("2026-01-04T17:00:00.000Z");
    expect(zonedToUtc("2026-12-31", "23:30", "Asia/Kolkata").toISOString()).toBe("2026-12-31T18:00:00.000Z");
    expect(zonedToUtc("2026-06-01", "00:15", "Pacific/Auckland").toISOString()).toBe("2026-05-31T12:15:00.000Z");
  });
});

describe("buildIcs", () => {
  const base = {
    uid: "plan-1@getcountmein.com",
    title: "Beach, day out",
    date: "2026-12-26",
    timeZone: "Africa/Lagos",
    stamp: new Date("2026-11-20T10:00:00Z"),
  };

  it("writes a timed event in the plan's zone with CRLF line endings", () => {
    const ics = buildIcs({ ...base, time: "11:00", location: "Tarkwa Bay; Lagos" });
    expect(ics).toContain("DTSTART:20261226T100000Z\r\n");
    expect(ics).toContain("DURATION:PT3H");
    expect(ics).toContain("SUMMARY:Beach\\, day out");
    expect(ics).toContain("LOCATION:Tarkwa Bay\\; Lagos");
    expect(ics).toContain("DTSTAMP:20261120T100000Z");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics.split("\r\n").every((l) => !l.includes("\n"))).toBe(true);
    expect(buildIcs({ ...base, time: null, description: "a\rb\r\nc" })).toContain("DESCRIPTION:a\\nb\\nc");
  });

  it("writes an all-day event ending the next day, across a year end", () => {
    const ics = buildIcs({ ...base, date: "2026-12-31", time: null });
    expect(ics).toContain("DTSTART;VALUE=DATE:20261231");
    expect(ics).toContain("DTEND;VALUE=DATE:20270101");
  });

  it("folds long lines at 75 bytes without splitting characters", () => {
    const ics = buildIcs({ ...base, time: null, description: "é".repeat(100) });
    const lines = ics.split("\r\n");
    const description = lines.findIndex((l) => l.startsWith("DESCRIPTION:"));
    expect(lines[description + 1]!.startsWith(" ")).toBe(true);
    expect(lines.slice(description, description + 3).join("").replace(/ (?=é)/g, "")).not.toContain("�");
    const encoded = (l: string) => [...l].reduce((n, c) => n + (c.charCodeAt(0) < 0x80 ? 1 : 2), 0);
    expect(lines.every((l) => encoded(l) <= 75)).toBe(true);
  });
});
