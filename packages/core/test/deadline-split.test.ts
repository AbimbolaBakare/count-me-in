import { describe, expect, it } from "vitest";
import { answerState, canMarkPaid, carryPayments, paymentsReset, checkAnswers, checkDeadline, checkOption, checkSplit, computeShares, createPlanInput, paidBlocker, splitEvenly, splitSummary } from "../src";

const plan = { status: "voting" as const, dateWindowStart: "2026-12-05", dateWindowEnd: "2026-12-20", answersCloseOn: "2026-12-01" };
const organiser = { isOrganiser: true };

describe("answer deadlines", () => {
  it("keeps answers open through the closing day and closes them after", () => {
    expect(answerState(plan, "2026-12-01")).toMatchObject({ kind: "open", closesOn: "2026-12-01" });
    expect(answerState(plan, "2026-12-02")).toEqual({ kind: "closed", on: "2026-12-01" });
    expect(answerState({ ...plan, answersCloseOn: null }, "2026-12-02")).toMatchObject({ kind: "open", closesOn: null });
    expect(answerState({ ...plan, status: "locked" }, "2026-11-20")).toEqual({ kind: "locked" });
  });

  it("refuses answers after the deadline but still allows options", () => {
    const answers = { availableDates: ["2026-12-12"], budgetMinor: null, noGos: [], notes: "" };
    expect(checkAnswers(answers, plan, "2026-12-02")).toMatchObject({ ok: false, message: expect.stringMatching(/closed/) });
    expect(checkAnswers(answers, plan, "2026-11-30").ok).toBe(true);
    expect(checkOption({ title: "Beach", date: "2026-12-12" }, plan, organiser, "2026-12-02", 0).ok).toBe(true);
  });

  it("lets only the organiser set a deadline between today and the end of the window, or clear it", () => {
    expect(checkDeadline("2026-12-10", plan, organiser, "2026-11-20")).toEqual({ ok: true, date: "2026-12-10" });
    expect(checkDeadline(null, plan, organiser, "2026-11-20")).toEqual({ ok: true, date: null });
    expect(checkDeadline("", plan, organiser, "2026-11-20")).toEqual({ ok: true, date: null });
    expect(checkDeadline("2026-12-10", plan, { isOrganiser: false }, "2026-11-20").ok).toBe(false);
    expect(checkDeadline("2026-11-19", plan, organiser, "2026-11-20").ok).toBe(false);
    expect(checkDeadline("2026-12-21", plan, organiser, "2026-11-20").ok).toBe(false);
    expect(checkDeadline("2026-13-01", plan, organiser, "2026-11-20").ok).toBe(false);
    expect(checkDeadline("2026-12-10", { ...plan, status: "locked" }, organiser, "2026-11-20").ok).toBe(false);
  });

  it("is optional at creation and must fall inside the window", () => {
    const base = { type: "hangout", title: "Beach", dateWindowStart: "2030-12-05", dateWindowEnd: "2030-12-20", organiserName: "Tolu", currency: "NGN", timeZone: "Africa/Lagos" };
    expect(createPlanInput.parse({ ...base, answersCloseOn: "" }).answersCloseOn).toBeNull();
    expect(createPlanInput.parse({ ...base, answersCloseOn: "2030-12-01" }).answersCloseOn).toBe("2030-12-01");
    expect(createPlanInput.safeParse({ ...base, answersCloseOn: "2030-12-25" }).success).toBe(false);
  });
});

describe("cost splits", () => {
  const people = ["p1", "p2", "p3"];
  const locked = { status: "locked" as const };

  it("splits a total evenly, giving leftover minor units to the first people", () => {
    expect(splitEvenly(1000, 3)).toEqual([334, 333, 333]);
    expect(splitEvenly(900, 3)).toEqual([300, 300, 300]);
    expect(splitEvenly(5, 0)).toEqual([]);
    expect(splitEvenly(1000, 3).reduce((a, b) => a + b, 0)).toBe(1000);
  });

  it("builds shares from a total or an amount each", () => {
    expect(checkSplit({ mode: "total", amountMinor: 1000, collectorId: "p2" }, locked, organiser, people)).toEqual({
      ok: true,
      collectorId: "p2",
      shares: [
        { participantId: "p1", amountMinor: 334 },
        { participantId: "p2", amountMinor: 333 },
        { participantId: "p3", amountMinor: 333 },
      ],
    });
    expect(checkSplit({ mode: "each", amountMinor: 500, collectorId: "p1" }, locked, organiser, people)).toMatchObject({
      ok: true,
      shares: [{ amountMinor: 500 }, { amountMinor: 500 }, { amountMinor: 500 }],
    });
  });

  it("refuses friends, unlocked plans, bad amounts and outsiders as collector", () => {
    const input = { mode: "total", amountMinor: 1000, collectorId: "p1" };
    expect(checkSplit(input, locked, { isOrganiser: false }, people)).toMatchObject({ ok: false, message: expect.stringMatching(/organiser/) });
    expect(checkSplit(input, { status: "voting" }, organiser, people)).toMatchObject({ ok: false, message: expect.stringMatching(/Lock/) });
    expect(checkSplit({ ...input, amountMinor: 0 }, locked, organiser, people).ok).toBe(false);
    expect(checkSplit({ ...input, amountMinor: 1.5 }, locked, organiser, people).ok).toBe(false);
    expect(checkSplit({ ...input, collectorId: "stranger" }, locked, organiser, people).ok).toBe(false);
    expect(checkSplit({ ...input, mode: "each", amountMinor: Number.MAX_SAFE_INTEGER - 1 }, locked, organiser, people)).toMatchObject({
      ok: false,
      message: "That amount is too large.",
    });
  });

  it("lets people mark their own share, and the collector or organiser mark anyone's", () => {
    expect(canMarkPaid({ participantId: "p1", isOrganiser: false }, "p1", "p2")).toBe(true);
    expect(canMarkPaid({ participantId: "p2", isOrganiser: false }, "p1", "p2")).toBe(true);
    expect(canMarkPaid({ participantId: "p3", isOrganiser: true }, "p1", "p2")).toBe(true);
    expect(canMarkPaid({ participantId: "p3", isOrganiser: false }, "p1", "p2")).toBe(false);
  });

  it("summarises the split for a viewer", () => {
    const paid = new Date();
    const shares = [
      { participantId: "p1", amountMinor: 300, paidAt: paid },
      { participantId: "p2", amountMinor: 300, paidAt: null },
    ];
    expect(splitSummary(shares, "p1", "p2")).toEqual({
      collectorId: "p1",
      viewerCollects: false,
      mine: { amountMinor: 300, paid: false },
      paidIds: ["p1"],
      unpaidIds: ["p2"],
      paidCount: 1,
      count: 2,
      collectedMinor: 300,
      totalMinor: 600,
    });
    expect(splitSummary(shares, "p1", "p1")).toMatchObject({ viewerCollects: true, mine: { paid: true } });
    expect(splitSummary(shares, "p1", undefined)).toMatchObject({ viewerCollects: false, mine: null });
    expect(splitSummary([], "p1", "p1")).toBeNull();
  });

  it("computes shares, or nothing when the total is too large", () => {
    expect(computeShares("total", 10, ["a", "b", "c"])?.map((s) => s.amountMinor)).toEqual([4, 3, 3]);
    expect(computeShares("each", 10, ["a", "b"])?.map((s) => s.amountMinor)).toEqual([10, 10]);
    expect(computeShares("each", Number.MAX_SAFE_INTEGER, ["a", "b"])).toBeNull();
  });

  it("blocks marking paid before lock and for people who aren't involved", () => {
    const plan = { status: "locked" as const, splitCollectorId: "p2" };
    expect(paidBlocker({ ...plan, status: "voting" }, { participantId: "p1", isOrganiser: false }, "p1")).toMatch(/Lock/);
    expect(paidBlocker(plan, { participantId: "p3", isOrganiser: false }, "p1")).toMatch(/Only/);
    expect(paidBlocker(plan, { participantId: "p2", isOrganiser: false }, "p1")).toBeNull();
  });
});

describe("redoing a split", () => {
  const paid = new Date("2026-11-20T10:00:00Z");
  const before = [
    { participantId: "p1", amountMinor: 500, paidAt: paid },
    { participantId: "p2", amountMinor: 500, paidAt: null },
    { participantId: "p3", amountMinor: 500, paidAt: paid },
  ];

  it("keeps a payment when that person's share didn't change", () => {
    const next = [
      { participantId: "p1", amountMinor: 500 },
      { participantId: "p2", amountMinor: 500 },
      { participantId: "p3", amountMinor: 600 },
    ];
    expect(carryPayments(before, next).map((s) => s.paidAt)).toEqual([paid, null, null]);
    expect(paymentsReset(before, next)).toBe(1);
  });

  it("gives new people an unpaid share and resets nothing on a same-amount redo", () => {
    const next = [...before.map(({ participantId, amountMinor }) => ({ participantId, amountMinor })), { participantId: "p4", amountMinor: 500 }];
    expect(carryPayments(before, next).at(-1)).toEqual({ participantId: "p4", amountMinor: 500, paidAt: null });
    expect(paymentsReset(before, next)).toBe(0);
    expect(paymentsReset([], next)).toBe(0);
  });
});
