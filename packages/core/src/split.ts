import { z } from "zod";
import type { MinorUnits, PlanStatus } from "./types";

export function splitEvenly(total: MinorUnits, people: number): MinorUnits[] {
  if (people <= 0) return [];
  const base = Math.floor(total / people);
  const extra = total - base * people;
  return Array.from({ length: people }, (_, i) => base + (i < extra ? 1 : 0));
}

const splitInput = z.object({
  mode: z.enum(["total", "each"]),
  amountMinor: z.number().int("Enter just the amount.").positive("Enter an amount above zero."),
  collectorId: z.string().min(1, "Pick who collects the money."),
});

export const SPLIT_ORGANISER_ONLY = "Only the organiser can split the cost.";
const SPLIT_NEEDS_LOCK = "Lock the plan before splitting the cost.";
const SPLIT_TOO_LARGE = "That amount is too large.";

export type SplitMode = "total" | "each";

export function computeShares(
  mode: SplitMode,
  amountMinor: MinorUnits,
  participantIds: readonly string[],
): { participantId: string; amountMinor: MinorUnits }[] | null {
  if (!Number.isSafeInteger(amountMinor * participantIds.length)) return null;
  const amounts = mode === "total" ? splitEvenly(amountMinor, participantIds.length) : participantIds.map(() => amountMinor);
  return participantIds.map((participantId, i) => ({ participantId, amountMinor: amounts[i]! }));
}

export type SplitCheck =
  | { ok: true; collectorId: string; shares: { participantId: string; amountMinor: MinorUnits }[] }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export function checkSplit(
  input: unknown,
  plan: { status: PlanStatus },
  viewer: { isOrganiser: boolean },
  participantIds: readonly string[],
): SplitCheck {
  if (!viewer.isOrganiser) return { ok: false, message: SPLIT_ORGANISER_ONLY };
  if (plan.status !== "locked") return { ok: false, message: SPLIT_NEEDS_LOCK };
  const parsed = splitInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the split.", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { mode, amountMinor, collectorId } = parsed.data;
  if (!participantIds.includes(collectorId)) return { ok: false, message: "Pick someone in the plan to collect the money." };
  const shares = computeShares(mode, amountMinor, participantIds);
  if (!shares) return { ok: false, message: SPLIT_TOO_LARGE, fieldErrors: { amountMinor: [SPLIT_TOO_LARGE] } };
  return { ok: true, collectorId, shares };
}

export function paidBlocker(
  plan: { status: PlanStatus; splitCollectorId: string | null },
  viewer: { participantId: string; isOrganiser: boolean },
  owner: string,
): string | null {
  if (plan.status !== "locked") return SPLIT_NEEDS_LOCK;
  return canMarkPaid(viewer, owner, plan.splitCollectorId) ? null : "Only they, the collector or the organiser can mark this.";
}

export interface SplitSummary {
  collectorId: string | null;
  viewerCollects: boolean;
  mine: { amountMinor: MinorUnits; paid: boolean } | null;
  paidIds: string[];
  unpaidIds: string[];
  paidCount: number;
  count: number;
  collectedMinor: MinorUnits;
  totalMinor: MinorUnits;
}

export function splitSummary(
  shares: readonly ShareRow[],
  collectorId: string | null,
  viewerId: string | undefined,
): SplitSummary | null {
  if (shares.length === 0) return null;
  const paid = shares.filter((s) => s.paidAt !== null);
  const mine = shares.find((s) => s.participantId === viewerId);
  return {
    collectorId,
    viewerCollects: !!viewerId && viewerId === collectorId,
    mine: mine ? { amountMinor: mine.amountMinor, paid: mine.paidAt !== null } : null,
    paidIds: paid.map((s) => s.participantId),
    unpaidIds: shares.filter((s) => s.paidAt === null).map((s) => s.participantId),
    paidCount: paid.length,
    count: shares.length,
    collectedMinor: paid.reduce((n, s) => n + s.amountMinor, 0),
    totalMinor: shares.reduce((n, s) => n + s.amountMinor, 0),
  };
}

export function canMarkPaid(viewer: { participantId: string; isOrganiser: boolean }, owner: string, collectorId: string | null): boolean {
  return viewer.isOrganiser || viewer.participantId === owner || viewer.participantId === collectorId;
}


export interface ShareRow {
  participantId: string;
  amountMinor: MinorUnits;
  paidAt: Date | null;
}

export function carryPayments(
  previous: readonly ShareRow[],
  next: readonly { participantId: string; amountMinor: MinorUnits }[],
): ShareRow[] {
  const before = new Map(previous.map((s) => [s.participantId, s]));
  return next.map((s) => {
    const old = before.get(s.participantId);
    return { ...s, paidAt: old && old.amountMinor === s.amountMinor ? old.paidAt : null };
  });
}

export function paymentsReset(previous: readonly ShareRow[], next: readonly { participantId: string; amountMinor: MinorUnits }[]): number {
  const after = new Map(next.map((s) => [s.participantId, s.amountMinor]));
  return previous.filter((s) => s.paidAt !== null && after.get(s.participantId) !== s.amountMinor).length;
}
