import { z } from "zod";
import { ANSWERS_CLOSED_MESSAGE, answerState, PLAN_LOCKED_MESSAGE, PLAN_PASSED_MESSAGE, validateAvailableDates, type DatedPlan } from "./plan";
import { constraintsInput, type ConstraintsInput } from "./schemas";
import type { IsoDate, MinorUnits } from "./types";

export type AnswersCheck =
  | { ok: true; answers: ConstraintsInput }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export function checkAnswers(input: unknown, plan: DatedPlan, today: IsoDate): AnswersCheck {
  const state = answerState(plan, today);
  if (state.kind === "locked") return { ok: false, message: PLAN_LOCKED_MESSAGE };
  if (state.kind === "closed") return { ok: false, message: ANSWERS_CLOSED_MESSAGE };

  const parsed = constraintsInput.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      message: issue ? `${issue.path.join(".") || "answers"}: ${issue.message}` : "Invalid answers.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const dates = parsed.data.availableDates;
  const dateError =
    state.kind === "open" ? validateAvailableDates(dates, state.window) : dates.length > 0 ? PLAN_PASSED_MESSAGE : null;
  if (dateError) return { ok: false, message: dateError, fieldErrors: { availableDates: [dateError] } };

  return { ok: true, answers: parsed.data };
}

export interface AnswersPatch {
  availableDates?: string[];
  budgetMinor?: MinorUnits | null;
  noGos?: string[];
  notes?: string;
}

export function mergeAnswers(
  saved: ConstraintsInput | null,
  patch: AnswersPatch,
  plan: DatedPlan,
  today: IsoDate,
): AnswersCheck {
  return checkAnswers(
    {
      availableDates: patch.availableDates ?? saved?.availableDates.filter((d) => d >= today) ?? [],
      budgetMinor: patch.budgetMinor !== undefined ? patch.budgetMinor : (saved?.budgetMinor ?? null),
      noGos: patch.noGos?.map((n) => n.trim()).filter(Boolean) ?? saved?.noGos ?? [],
      notes: patch.notes ?? saved?.notes ?? "",
    },
    plan,
    today,
  );
}
