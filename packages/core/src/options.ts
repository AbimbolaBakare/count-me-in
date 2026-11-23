import { z } from "zod";
import { formatMoney } from "./money";
import { answerState, PLAN_LOCKED_MESSAGE, PLAN_PASSED_MESSAGE, validateAvailableDates, type DatedPlan } from "./plan";
import { isoDateSchema } from "./schemas";
import type { CurrencyCode, IsoDate, MinorUnits, PlanStatus } from "./types";

export const MAX_OPTIONS = 12;

export const optionInput = z.object({
  title: z.string().trim().min(1, "Give the option a name.").max(80, "Keep it under 80 characters."),
  description: z.string().trim().max(300, "Keep the details under 300 characters.").default(""),
  date: isoDateSchema.nullable().default(null),
  venue: z
    .string()
    .trim()
    .max(80, "Keep the place under 80 characters.")
    .nullable()
    .default(null)
    .transform((v) => v || null),
  costPerPersonMinor: z.number().int().nonnegative().nullable().default(null),
});
export type OptionInput = z.infer<typeof optionInput>;

export interface PlanOption extends OptionInput {
  id: string;
}

export interface Vote {
  optionId: string;
  participantId: string;
}

type OptionCheck =
  | { ok: true; option: OptionInput }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

const OPTIONS_FULL_MESSAGE = `A plan can have up to ${MAX_OPTIONS} options. Remove one first.`;
const OPTION_PASSED_MESSAGE = "This option's date has passed.";
export const OPTIONS_ORGANISER_ONLY = "Only the organiser can change options.";

export function optionsBlocker(plan: Pick<DatedPlan, "status">, viewer: { isOrganiser: boolean }): string | null {
  if (!viewer.isOrganiser) return OPTIONS_ORGANISER_ONLY;
  return plan.status === "locked" ? PLAN_LOCKED_MESSAGE : null;
}

export function canAddOption(plan: Pick<DatedPlan, "status">, viewer: { isOrganiser: boolean }, existing: number): boolean {
  return optionsBlocker(plan, viewer) === null && existing < MAX_OPTIONS;
}

export function checkOption(
  input: unknown,
  plan: DatedPlan,
  viewer: { isOrganiser: boolean },
  today: IsoDate,
  existing: number,
): OptionCheck {
  const blocked = optionsBlocker(plan, viewer);
  if (blocked) return { ok: false, message: blocked };
  if (existing >= MAX_OPTIONS) return { ok: false, message: OPTIONS_FULL_MESSAGE };

  const parsed = optionInput.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Check the option.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { date } = parsed.data;
  if (date) {
    const state = answerState(plan, today);
    const error = state.kind === "open" ? validateAvailableDates([date], state.window) : PLAN_PASSED_MESSAGE;
    if (error) return { ok: false, message: error, fieldErrors: { date: [error] } };
  }
  return { ok: true, option: parsed.data };
}

export function voteBlocker(
  plan: Pick<DatedPlan, "status">,
  option: { date: IsoDate | null },
  today: IsoDate,
  on: boolean,
): string | null {
  if (plan.status === "locked") return PLAN_LOCKED_MESSAGE;
  if (on && option.date && option.date < today) return OPTION_PASSED_MESSAGE;
  return null;
}

export function statusAfterOptionsChange(status: PlanStatus, optionCount: number): PlanStatus {
  if (status === "collecting" && optionCount > 0) return "voting";
  if (status === "voting" && optionCount === 0) return "collecting";
  return status;
}

export function formatOptionCost(minor: MinorUnits | null, currency: CurrencyCode): string | null {
  if (minor === null) return null;
  return minor === 0 ? "Free" : `${formatMoney(minor, currency)} each`;
}

export interface OptionTally<T extends PlanOption = PlanOption> {
  option: T;
  voterIds: string[];
  leading: boolean;
}

export function tallyVotes<T extends PlanOption>(options: readonly T[], votes: readonly Vote[]): OptionTally<T>[] {
  const voters = new Map<string, Set<string>>(options.map((o) => [o.id, new Set()]));
  for (const v of votes) voters.get(v.optionId)?.add(v.participantId);
  const top = Math.max(0, ...[...voters.values()].map((s) => s.size));
  return options
    .map((option, index) => ({ option, index, voterIds: [...voters.get(option.id)!] }))
    .sort((a, b) => b.voterIds.length - a.voterIds.length || a.index - b.index)
    .map(({ option, voterIds }) => ({ option, voterIds, leading: top > 0 && voterIds.length === top }));
}

export function nonVoters(tallies: readonly OptionTally[], participantIds: readonly string[]): string[] {
  if (tallies.length === 0) return [];
  const voted = new Set(tallies.flatMap((t) => t.voterIds));
  return participantIds.filter((id) => !voted.has(id));
}
