"use server";

import { revalidatePath } from "next/cache";
import { checkLock, LOCK_ORGANISER_ONLY, todayIn } from "@countmein/core";
import { finalisePlan, getDb } from "@countmein/db";
import { overLimit } from "../rate-limit";
import { currentParticipant } from "../session";
import { isUuid, TOO_MANY, type ActionResult } from "./form";

export async function lockPlanAction(planId: string, input: unknown): Promise<ActionResult> {
  const me = isUuid(planId) ? await currentParticipant(planId) : undefined;
  if (!me?.participant.isOrganiser) return { ok: false, message: LOCK_ORGANISER_ONLY };
  if (await overLimit("lockPerParticipant", me.participant.id)) return { ok: false, message: TOO_MANY };

  const locked = await finalisePlan(getDb(), planId, (plan, options) => {
    const checked = checkLock(input, plan, me.participant, todayIn(plan.timeZone), options);
    return checked.ok ? { ok: true, value: checked.lock } : checked;
  });
  if (!locked.ok) return locked;
  revalidatePath(`/plan/${planId}`);
  return { ok: true, message: "Locked." };
}
