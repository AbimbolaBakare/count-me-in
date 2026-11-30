"use server";

import { redirect } from "next/navigation";
import { answerState, canJoin, createPlanInput, joinPlanInput, PLAN_CLOSED_MESSAGE, todayIn } from "@countmein/core";
import { createPlan, getDb, getPlanByShareCode, joinPlan } from "@countmein/db";
import { clientIp, overLimit } from "../rate-limit";
import { rememberParticipant } from "../session";
import { fromZod, keepValues, text, TOO_MANY, type FormState } from "./form";

export async function createPlanAction(_prev: FormState, form: FormData): Promise<FormState> {
  return keepValues(form, await create(form));
}

export async function joinPlanAction(_prev: FormState, form: FormData): Promise<FormState> {
  return keepValues(form, await join(form));
}

async function create(form: FormData): Promise<FormState> {
  const parsed = createPlanInput.safeParse({
    type: text(form, "type"),
    title: text(form, "title"),
    area: text(form, "area"),
    dateWindowStart: text(form, "dateWindowStart"),
    dateWindowEnd: text(form, "dateWindowEnd"),
    organiserName: text(form, "organiserName"),
    currency: text(form, "currency"),
    timeZone: text(form, "timeZone"),
    answersCloseOn: text(form, "answersCloseOn"),
  });
  if (!parsed.success) return fromZod(parsed.error);
  if (await overLimit("createPerIp", await clientIp())) return { message: TOO_MANY };

  const { plan, organiser } = await createPlan(getDb(), parsed.data);
  await rememberParticipant(plan.id, organiser.linkToken);
  redirect(`/me/${organiser.linkToken}?new=1`);
}

async function join(form: FormData): Promise<FormState> {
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

  const joined = await joinPlan(db, plan.id, parsed.data.displayName, (p) => (canJoin(p.status) ? null : PLAN_CLOSED_MESSAGE));
  if (!joined.ok) return { message: joined.message };
  await rememberParticipant(plan.id, joined.value.linkToken);
  redirect(answerState(plan, todayIn(plan.timeZone)).kind === "closed" ? `/plan/${plan.id}` : `/me/${joined.value.linkToken}`);
}
