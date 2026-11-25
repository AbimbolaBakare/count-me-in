"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkAnswers, parseMoney, parseNoGos, todayIn, type ConstraintsInput } from "@countmein/core";
import { getDb, getParticipantByToken, upsertConstraints, type Guarded, type PlanRow } from "@countmein/db";
import { clientIp, overLimit } from "../rate-limit";
import { currentParticipant, getRememberedToken, rememberParticipant } from "../session";
import { BAD_AMOUNT, isUuid, JOIN_FIRST, keepValues, text, TOO_MANY, withFieldErrors, type ActionResult, type FormState } from "./form";

const answersFor =
  (input: unknown) =>
  (plan: PlanRow): Guarded<ConstraintsInput> => {
    const checked = checkAnswers(input, plan, todayIn(plan.timeZone));
    return checked.ok ? { ok: true, value: checked.answers } : checked;
  };

export async function saveDraftAnswersAction(planId: string, draft: unknown): Promise<ActionResult> {
  const me = isUuid(planId) ? await currentParticipant(planId) : undefined;
  if (!me) return { ok: false, message: JOIN_FIRST };
  if (await overLimit("savePerParticipant", me.participant.id)) return { ok: false, message: TOO_MANY };

  const saved = await upsertConstraints(getDb(), planId, me.participant.id, answersFor(draft));
  if (!saved.ok) return { ok: false, message: saved.message };
  revalidatePath(`/plan/${planId}`);
  return { ok: true, message: "Saved." };
}

export async function rememberMeAction(linkToken: unknown, replace: unknown): Promise<ActionResult> {
  if (typeof linkToken !== "string" || linkToken.length > 100) return { ok: false, message: "Link not found." };
  if (await overLimit("rememberPerIp", await clientIp())) return { ok: false, message: TOO_MANY };
  const found = await getParticipantByToken(getDb(), linkToken);
  if (!found) return { ok: false, message: "Link not found." };
  const remembered = await getRememberedToken(found.plan.id);
  if (remembered && remembered !== linkToken && replace !== true) {
    return { ok: false, message: "This phone is already saved as someone else in this plan." };
  }
  await rememberParticipant(found.plan.id, linkToken);
  revalidatePath(`/me/${linkToken}`);
  return { ok: true, message: "Saved on this phone." };
}

export async function saveConstraintsAction(_prev: FormState, form: FormData): Promise<FormState> {
  return keepValues(form, await saveConstraints(form));
}

async function saveConstraints(form: FormData): Promise<FormState> {
  const db = getDb();
  const found = await getParticipantByToken(db, text(form, "linkToken"));
  if (!found) return { message: "We couldn't find your spot in this plan." };
  const { participant, plan } = found;
  if (await overLimit("savePerParticipant", participant.id)) return { message: TOO_MANY };

  let budgetMinor: number | null;
  try {
    budgetMinor = parseMoney(text(form, "budget"), plan.currency);
  } catch {
    return withFieldErrors({ budgetMinor: [BAD_AMOUNT] });
  }

  const saved = await upsertConstraints(
    db,
    plan.id,
    participant.id,
    answersFor({
      availableDates: form.getAll("dates").filter((d): d is string => typeof d === "string"),
      budgetMinor,
      noGos: parseNoGos(text(form, "noGos")),
      notes: text(form, "notes"),
    }),
  );
  if (!saved.ok) return saved.fieldErrors ? withFieldErrors(saved.fieldErrors) : { message: saved.message };
  await rememberParticipant(plan.id, participant.linkToken);
  redirect(`/plan/${plan.id}?saved=1`);
}
