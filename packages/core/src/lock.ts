import { z } from "zod";
import { canTransition, openWindow, PLAN_CLOSED_MESSAGE, PLAN_PASSED_MESSAGE, validateAvailableDates, type DatedPlan } from "./plan";
import { isoDateSchema } from "./schemas";
import type { IsoDate, MinorUnits, PlanStatus } from "./types";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const lockInput = z.object({
  optionId: z.uuid().nullable().default(null),
  date: isoDateSchema,
  time: z
    .string()
    .trim()
    .nullable()
    .default(null)
    .transform((v) => v || null)
    .refine((v) => v === null || TIME.test(v), "Use a time like 19:30."),
});
export type LockInput = z.infer<typeof lockInput>;

export const LOCK_ORGANISER_ONLY = "Only the organiser can lock the plan.";

type LockCheck =
  | { ok: true; lock: LockInput }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export function checkLock(
  input: unknown,
  plan: DatedPlan,
  viewer: { isOrganiser: boolean },
  today: IsoDate,
  options: readonly { id: string; date: IsoDate | null }[],
): LockCheck {
  if (!viewer.isOrganiser) return { ok: false, message: LOCK_ORGANISER_ONLY };
  if (!canTransition(plan.status, "locked")) return { ok: false, message: PLAN_CLOSED_MESSAGE };

  const parsed = lockInput.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the plan details.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { optionId, date } = parsed.data;
  const window = openWindow(plan, today);
  if (!window) return { ok: false, message: PLAN_PASSED_MESSAGE };
  const dateError = validateAvailableDates([date], window);
  if (dateError) return { ok: false, message: dateError, fieldErrors: { date: [dateError] } };

  if (optionId) {
    const option = options.find((o) => o.id === optionId);
    if (!option) return { ok: false, message: "That option was removed." };
    if (option.date && option.date !== date) return { ok: false, message: "Use the option's own date." };
  }
  return { ok: true, lock: parsed.data };
}

export const isLocked = (plan: { status: PlanStatus }) => plan.status === "locked";

export function isLockable(option: { date: IsoDate | null }, plan: Omit<DatedPlan, "status">, today: IsoDate): boolean {
  const window = openWindow(plan, today);
  return !!window && (option.date === null || validateAvailableDates([option.date], window) === null);
}

interface LockedPlanFields {
  title: string;
  area: string;
  lockedDate: IsoDate | null;
  lockedTime: string | null;
  lockedOptionId: string | null;
}

interface LockableOption {
  id: string;
  title: string;
  description: string;
  venue: string | null;
  costPerPersonMinor: MinorUnits | null;
}

export interface LockedDetails {
  title: string;
  optionTitle: string | null;
  date: IsoDate;
  time: string | null;
  place: string | null;
  costMinor: MinorUnits | null;
  description: string;
}

export function lockedDetails(plan: LockedPlanFields, options: readonly LockableOption[]): LockedDetails | null {
  if (!plan.lockedDate) return null;
  const option = options.find((o) => o.id === plan.lockedOptionId) ?? null;
  return {
    title: option?.title ?? plan.title,
    optionTitle: option?.title ?? null,
    date: plan.lockedDate,
    time: plan.lockedTime,
    place: option?.venue ?? (plan.area || null),
    costMinor: option?.costPerPersonMinor ?? null,
    description: option?.description ?? "",
  };
}
