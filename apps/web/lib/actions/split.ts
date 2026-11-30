"use server";

import { refresh } from "next/cache";
import { carryPayments, checkSplit, paidBlocker, parseMoney, SPLIT_ORGANISER_ONLY } from "@countmein/core";
import { getDb, saveSplit, setPaid } from "@countmein/db";
import { overLimit } from "../rate-limit";
import { currentParticipant } from "../session";
import { BAD_AMOUNT, isUuid, JOIN_FIRST, keepValues, text, TOO_MANY, withFieldErrors, type ActionResult, type FormState } from "./form";

export async function saveSplitAction(_prev: FormState, form: FormData): Promise<FormState> {
  return keepValues(form, await split(form));
}

async function split(form: FormData): Promise<FormState> {
  const planId = text(form, "planId");
  const me = isUuid(planId) ? await currentParticipant(planId) : undefined;
  if (!me?.participant.isOrganiser) return { message: SPLIT_ORGANISER_ONLY };
  if (await overLimit("splitPerParticipant", me.participant.id)) return { message: TOO_MANY };

  const saved = await saveSplit(getDb(), planId, (plan, people, existing) => {
    let amountMinor: number | null;
    try {
      amountMinor = parseMoney(text(form, "amount"), plan.currency);
    } catch {
      return { ok: false, message: BAD_AMOUNT, fieldErrors: { amountMinor: [BAD_AMOUNT] } };
    }
    const checked = checkSplit(
      { mode: text(form, "mode"), amountMinor: amountMinor ?? undefined, collectorId: text(form, "collectorId") },
      plan,
      me.participant,
      people,
    );
    return checked.ok ? { ok: true, value: { collectorId: checked.collectorId, shares: carryPayments(existing, checked.shares) } } : checked;
  });
  if (!saved.ok) return saved.fieldErrors ? withFieldErrors(saved.fieldErrors) : { message: saved.message };
  refresh();
  return {};
}

export async function markPaidAction(planId: string, participantId: string, paid: boolean): Promise<ActionResult> {
  if (!isUuid(participantId) || typeof paid !== "boolean") return { ok: false, message: "That didn't work. Refresh the page and try again." };
  const me = isUuid(planId) ? await currentParticipant(planId) : undefined;
  if (!me) return { ok: false, message: JOIN_FIRST };
  if (await overLimit("paidPerParticipant", me.participant.id)) return { ok: false, message: TOO_MANY };

  const viewer = { participantId: me.participant.id, isOrganiser: me.participant.isOrganiser };
  const saved = await setPaid(getDb(), planId, participantId, paid, (plan) => paidBlocker(plan, viewer, participantId));
  if (!saved.ok) return saved;
  refresh();
  return { ok: true, message: paid ? "Marked as paid." : "Marked as not paid." };
}
