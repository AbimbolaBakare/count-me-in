"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  canJoin,
  checkAnswers,
  PLAN_CLOSED_MESSAGE,
  createPlanInput,
  joinPlanInput,
  parseMoney,
  parseNoGos,
  todayIn,
} from "@countmein/core";
import {
  createPlan,
  getDb,
  getParticipantByToken,
  getPlanById,
  getPlanByShareCode,
  joinPlan,
  upsertConstraints,
} from "@countmein/db";
import { clientIp, overLimit } from "./rate-limit";
import { currentParticipant, rememberParticipant } from "./session";

export interface FormState {
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
}

const withFieldErrors = (fieldErrors: FormState["fieldErrors"]): FormState => ({
  message: "Check the highlighted fields.",
  fieldErrors,
});

const fromZod = (error: z.ZodError) => withFieldErrors(z.flattenError(error).fieldErrors);

const TOO_MANY = "Too many attempts. Try again in a bit.";

const text = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

export async function createPlanAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = createPlanInput.safeParse({
    type: text(form, "type"),
    title: text(form, "title"),
    area: text(form, "area"),
    dateWindowStart: text(form, "dateWindowStart"),
    dateWindowEnd: text(form, "dateWindowEnd"),
    organiserName: text(form, "organiserName"),
    currency: text(form, "currency"),
    timeZone: text(form, "timeZone"),
  });
  if (!parsed.success) return fromZod(parsed.error);
  if (await overLimit("createPerIp", await clientIp())) return { message: TOO_MANY };

  const { plan, organiser } = await createPlan(getDb(), parsed.data);
  await rememberParticipant(plan.id, organiser.linkToken);
  redirect(`/me/${organiser.linkToken}?new=1`);
}

export async function joinPlanAction(_prev: FormState, form: FormData): Promise<FormState> {
  const parsed = joinPlanInput.safeParse({
    shareCode: text(form, "shareCode"),
    displayName: text(form, "displayName"),
  });
  if (!parsed.success) return fromZod(parsed.error);

  const db = getDb();
  const plan = await getPlanByShareCode(db, parsed.data.shareCode);
  if (!plan) return { message: "This invite link doesn't work any more." };
  if (!canJoin(plan.status)) return { message: PLAN_CLOSED_MESSAGE };
  if (await overLimit("joinPerIp", await clientIp())) return { message: TOO_MANY };

  const participant = await joinPlan(db, plan.id, parsed.data.displayName);
  await rememberParticipant(plan.id, participant.linkToken);
  redirect(`/me/${participant.linkToken}`);
}

export async function saveDraftAnswersAction(
  planId: string,
  draft: unknown,
): Promise<{ ok: boolean; message: string }> {
  const db = getDb();
  const [me, plan] = await Promise.all([currentParticipant(planId), getPlanById(db, planId)]);
  if (!me || !plan) return { ok: false, message: "Join the plan first." };
  if (await overLimit("savePerParticipant", me.participant.id)) return { ok: false, message: TOO_MANY };

  const checked = checkAnswers(draft, plan, todayIn(plan.timeZone));
  if (!checked.ok) return { ok: false, message: checked.message };

  await upsertConstraints(db, plan.id, me.participant.id, checked.answers);
  revalidatePath(`/plan/${plan.id}`);
  return { ok: true, message: "Saved." };
}

export async function saveConstraintsAction(_prev: FormState, form: FormData): Promise<FormState> {
  const db = getDb();
  const found = await getParticipantByToken(db, text(form, "linkToken"));
  if (!found) return { message: "We couldn't find your spot in this plan." };
  const { participant, plan } = found;
  if (await overLimit("savePerParticipant", participant.id)) return { message: TOO_MANY };

  let budgetMinor: number | null;
  try {
    budgetMinor = parseMoney(text(form, "budget"), plan.currency);
  } catch {
    return withFieldErrors({ budgetMinor: ["Enter just the amount, like 15,000."] });
  }

  const checked = checkAnswers(
    {
      availableDates: form.getAll("dates").filter((d): d is string => typeof d === "string"),
      budgetMinor,
      noGos: parseNoGos(text(form, "noGos")),
      notes: text(form, "notes"),
    },
    plan,
    todayIn(plan.timeZone),
  );
  if (!checked.ok) {
    return checked.fieldErrors ? withFieldErrors(checked.fieldErrors) : { message: checked.message };
  }

  await upsertConstraints(db, plan.id, participant.id, checked.answers);
  await rememberParticipant(plan.id, participant.linkToken);
  redirect(`/plan/${plan.id}?saved=1`);
}
