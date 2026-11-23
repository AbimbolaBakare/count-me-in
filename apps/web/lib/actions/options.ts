"use server";

import { revalidatePath } from "next/cache";
import {
  checkOption,
  optionsBlocker,
  OPTIONS_ORGANISER_ONLY,
  parseMoney,
  statusAfterOptionsChange,
  todayIn,
  voteBlocker,
} from "@countmein/core";
import { addOption, getDb, removeOption, setVote } from "@countmein/db";
import { overLimit } from "../rate-limit";
import { currentParticipant } from "../session";
import { BAD_AMOUNT, isUuid, JOIN_FIRST, keepValues, text, TOO_MANY, withFieldErrors, type ActionResult, type FormState } from "./form";

async function me(planId: string) {
  return isUuid(planId) ? (await currentParticipant(planId))?.participant : undefined;
}

async function saveOption(planId: string, toInput: (currency: string) => unknown): Promise<FormState & { ok: boolean }> {
  const viewer = await me(planId);
  if (!viewer?.isOrganiser) return { ok: false, message: OPTIONS_ORGANISER_ONLY };
  if (await overLimit("optionPerParticipant", viewer.id)) return { ok: false, message: TOO_MANY };

  const saved = await addOption(
    getDb(),
    planId,
    (plan, existing) => {
      let input: unknown;
      try {
        input = toInput(plan.currency);
      } catch {
        return { ok: false, message: BAD_AMOUNT, fieldErrors: { costPerPersonMinor: [BAD_AMOUNT] } };
      }
      const checked = checkOption(input, plan, viewer, todayIn(plan.timeZone), existing);
      return checked.ok ? { ok: true, value: checked.option } : checked;
    },
    statusAfterOptionsChange,
  );
  if (!saved.ok) return { ok: false, ...(saved.fieldErrors ? withFieldErrors(saved.fieldErrors) : { message: saved.message }) };

  revalidatePath(`/plan/${planId}`);
  return { ok: true, message: "Added." };
}

export async function addOptionAction(_prev: FormState, form: FormData): Promise<FormState> {
  const { ok, ...state } = await saveOption(text(form, "planId"), (currency) => ({
    title: text(form, "title"),
    description: text(form, "description"),
    date: text(form, "date") || null,
    venue: text(form, "venue"),
    costPerPersonMinor: parseMoney(text(form, "cost"), currency),
  }));
  return ok ? {} : keepValues(form, state);
}

export async function addDraftOptionAction(planId: string, draft: unknown): Promise<ActionResult> {
  const { ok, message = "" } = await saveOption(planId, () => draft);
  return { ok, message };
}

export async function removeOptionAction(planId: string, optionId: string): Promise<ActionResult> {
  const viewer = await me(planId);
  if (!viewer?.isOrganiser || !isUuid(optionId)) return { ok: false, message: OPTIONS_ORGANISER_ONLY };
  if (await overLimit("optionPerParticipant", viewer.id)) return { ok: false, message: TOO_MANY };

  const removed = await removeOption(getDb(), planId, optionId, (plan) => optionsBlocker(plan, viewer), statusAfterOptionsChange);
  if (!removed.ok) return removed;
  revalidatePath(`/plan/${planId}`);
  return { ok: true, message: "Removed." };
}

export async function voteAction(planId: string, optionId: string, on: boolean): Promise<ActionResult> {
  if (!isUuid(optionId) || typeof on !== "boolean") return { ok: false, message: JOIN_FIRST };
  const viewer = await me(planId);
  if (!viewer) return { ok: false, message: JOIN_FIRST };
  if (await overLimit("votePerParticipant", viewer.id)) return { ok: false, message: TOO_MANY };

  const voted = await setVote(getDb(), planId, optionId, viewer.id, on, (plan, option) =>
    voteBlocker(plan, option, todayIn(plan.timeZone), on),
  );
  if (!voted.ok) return voted;
  revalidatePath(`/plan/${planId}`);
  return { ok: true, message: on ? "Voted." : "Vote removed." };
}
