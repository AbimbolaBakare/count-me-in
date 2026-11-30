import { isIsoDate } from "./dates";
import { PLAN_LOCKED_MESSAGE, type DatedPlan } from "./plan";
import type { IsoDate } from "./types";

const DEADLINE_RANGE_MESSAGE = "Pick a day from today up to the last date of the plan.";

export function validateDeadline(date: IsoDate, windowEnd: IsoDate, today: IsoDate): string | null {
  return date < today || date > windowEnd ? DEADLINE_RANGE_MESSAGE : null;
}

export const DEADLINE_ORGANISER_ONLY = "Only the organiser can change when answers close.";

export function checkDeadline(
  input: unknown,
  plan: DatedPlan,
  viewer: { isOrganiser: boolean },
  today: IsoDate,
): { ok: true; date: IsoDate | null } | { ok: false; message: string } {
  if (!viewer.isOrganiser) return { ok: false, message: DEADLINE_ORGANISER_ONLY };
  if (plan.status === "locked") return { ok: false, message: PLAN_LOCKED_MESSAGE };
  if (input === null || input === "") return { ok: true, date: null };
  if (typeof input !== "string" || !isIsoDate(input)) return { ok: false, message: "Use a real date (YYYY-MM-DD)." };
  const error = validateDeadline(input, plan.dateWindowEnd, today);
  return error ? { ok: false, message: error } : { ok: true, date: input };
}
