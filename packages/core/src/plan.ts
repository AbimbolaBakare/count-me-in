import { daysInWindow, isInWindow } from "./dates";
import type { DateWindow, IsoDate, MinorUnits, ParticipantConstraints, PlanStatus } from "./types";

export const MAX_WINDOW_DAYS = 62;

const TRANSITIONS: Record<PlanStatus, readonly PlanStatus[]> = {
  collecting: ["voting", "locked"],
  voting: ["collecting", "locked"],
  locked: [],
};

export function canTransition(from: PlanStatus, to: PlanStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function validateDateWindow(window: DateWindow): string | null {
  const days = daysInWindow(window);
  if (days < 1) return "The end date must be on or after the start date.";
  if (days > MAX_WINDOW_DAYS) return `Keep the window to ${MAX_WINDOW_DAYS} days or fewer.`;
  return null;
}

export interface ConstraintSummary {
  responded: number;
  budget: { lowestMinor: MinorUnits; medianMinor: MinorUnits; withoutBudget: number } | null;
  noGos: { text: string; count: number }[];
}

export function summarizeConstraints(
  constraints: readonly ParticipantConstraints[],
): ConstraintSummary {
  const budgets = constraints
    .map((c) => c.budgetMinor)
    .filter((b): b is MinorUnits => b !== null)
    .sort((a, b) => a - b);

  const noGoCounts = new Map<string, { text: string; count: number }>();
  for (const c of constraints) {
    for (const text of uniqueIgnoringCase(c.noGos)) {
      const key = text.toLowerCase();
      const entry = noGoCounts.get(key);
      if (entry) entry.count++;
      else noGoCounts.set(key, { text, count: 1 });
    }
  }

  return {
    responded: constraints.length,
    budget:
      budgets.length === 0
        ? null
        : {
            lowestMinor: budgets[0]!,
            medianMinor: median(budgets),
            withoutBudget: constraints.length - budgets.length,
          },
    noGos: [...noGoCounts.values()].sort(
      (a, b) => b.count - a.count || a.text.localeCompare(b.text),
    ),
  };
}

function median(sorted: readonly number[]): number {
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]!
    : Math.floor((sorted[mid - 1]! + sorted[mid]!) / 2);
}

export function canEditConstraints(status: PlanStatus): boolean {
  return status !== "locked";
}

export function canJoin(status: PlanStatus): boolean {
  return status !== "locked";
}

export const PLAN_LOCKED_MESSAGE = "This plan is locked, so answers can't change.";
export const PLAN_PASSED_MESSAGE = "This plan's dates have passed.";
export const PLAN_CLOSED_MESSAGE = "This plan is already locked.";

export function remainingWindow(window: DateWindow, today: IsoDate): DateWindow | null {
  if (window.end < today) return null;
  return { start: window.start < today ? today : window.start, end: window.end };
}

export interface DatedPlan {
  status: PlanStatus;
  dateWindowStart: IsoDate;
  dateWindowEnd: IsoDate;
  answersCloseOn?: IsoDate | null;
}

export type AnswerState =
  | { kind: "locked" }
  | { kind: "passed" }
  | { kind: "closed"; on: IsoDate }
  | { kind: "open"; window: DateWindow; closesOn: IsoDate | null };

export const ANSWERS_CLOSED_MESSAGE = "Answers for this plan have closed.";

export function openWindow(plan: Omit<DatedPlan, "status">, today: IsoDate): DateWindow | null {
  return remainingWindow({ start: plan.dateWindowStart, end: plan.dateWindowEnd }, today);
}

export function answerState(plan: DatedPlan, today: IsoDate): AnswerState {
  if (!canEditConstraints(plan.status)) return { kind: "locked" };
  const closesOn = plan.answersCloseOn ?? null;
  if (closesOn && today > closesOn) return { kind: "closed", on: closesOn };
  const window = openWindow(plan, today);
  return window ? { kind: "open", window, closesOn } : { kind: "passed" };
}

export function validateAvailableDates(dates: readonly string[], window: DateWindow): string | null {
  return dates.every((d) => isInWindow(d, window)) ? null : `Pick dates between ${window.start} and ${window.end}.`;
}

export function uniqueIgnoringCase(items: readonly string[]): string[] {
  const seen = new Set<string>();
  return items
    .map((item) => item.trim())
    .filter((item) => {
      const key = item.toLowerCase();
      if (!item || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export function parseNoGos(text: string): string[] {
  return uniqueIgnoringCase(text.split(/[,\n;]/));
}

export function visibleAnswers(
  answers: readonly ParticipantConstraints[],
  viewer: { participantId: string; isOrganiser: boolean },
): ParticipantConstraints[] {
  if (viewer.isOrganiser) return [...answers];
  return answers.map((a) => (a.participantId === viewer.participantId ? a : { ...a, budgetMinor: null }));
}
