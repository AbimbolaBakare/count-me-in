"use server";

import { refresh } from "next/cache";
import { checkDeadline, DEADLINE_ORGANISER_ONLY, todayIn } from "@countmein/core";
import { getDb, setDeadline } from "@countmein/db";
import { overLimit } from "../rate-limit";
import { currentParticipant } from "../session";
import { isUuid, TOO_MANY, type ActionResult } from "./form";

export async function setDeadlineAction(planId: string, date: unknown): Promise<ActionResult> {
  const me = isUuid(planId) ? await currentParticipant(planId) : undefined;
  if (!me?.participant.isOrganiser) return { ok: false, message: DEADLINE_ORGANISER_ONLY };
  if (await overLimit("deadlinePerParticipant", me.participant.id)) return { ok: false, message: TOO_MANY };

  const saved = await setDeadline(getDb(), planId, (plan) => {
    const checked = checkDeadline(date, plan, me.participant, todayIn(plan.timeZone));
    return checked.ok ? { ok: true, value: checked.date } : checked;
  });
  if (!saved.ok) return saved;
  refresh();
  return { ok: true, message: "Saved." };
}
