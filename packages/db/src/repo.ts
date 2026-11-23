import { and, asc, eq, lt, sql } from "drizzle-orm";
import {
  generateLinkToken,
  generateShareCode,
  type ConstraintsInput,
  type CreatePlanInput,
  type OptionInput,
  type ParticipantConstraints,
  type PlanStatus,
} from "@countmein/core";
import type { Db } from "./client";
import { constraints, groups, options, participants, plans, rateLimits, votes } from "./schema";

export type PlanRow = typeof plans.$inferSelect;
export type ParticipantRow = typeof participants.$inferSelect;
export type OptionRow = typeof options.$inferSelect;

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type Guarded<T> =
  | { ok: true; value: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> };

export async function createPlan(db: Db, input: CreatePlanInput) {
  return db.transaction(async (tx) => {
    const [group] = await tx.insert(groups).values({ name: input.title }).returning();
    const [plan] = await tx
      .insert(plans)
      .values({
        groupId: group!.id,
        type: input.type,
        title: input.title,
        area: input.area,
        currency: input.currency,
        timeZone: input.timeZone,
        dateWindowStart: input.dateWindowStart,
        dateWindowEnd: input.dateWindowEnd,
        shareCode: generateShareCode(),
      })
      .returning();
    const [organiser] = await tx
      .insert(participants)
      .values({
        planId: plan!.id,
        displayName: input.organiserName,
        linkToken: generateLinkToken(),
        isOrganiser: true,
      })
      .returning();
    return { plan: plan!, organiser: organiser! };
  });
}

export async function getPlanByShareCode(db: Db, shareCode: string) {
  return db.query.plans.findFirst({ where: eq(plans.shareCode, shareCode) });
}

export async function getPlanById(db: Db, planId: string) {
  return db.query.plans.findFirst({ where: eq(plans.id, planId) });
}

export async function getParticipantInPlan(db: Db, planId: string, linkToken: string) {
  return db.query.participants.findFirst({
    where: and(eq(participants.planId, planId), eq(participants.linkToken, linkToken)),
  });
}

export async function getParticipantNames(db: Db, planId: string) {
  return db
    .select({ displayName: participants.displayName, isOrganiser: participants.isOrganiser })
    .from(participants)
    .where(eq(participants.planId, planId))
    .orderBy(asc(participants.createdAt));
}

export async function joinPlan(db: Db, planId: string, displayName: string) {
  const [participant] = await db
    .insert(participants)
    .values({ planId, displayName, linkToken: generateLinkToken() })
    .returning();
  return participant!;
}

export async function getParticipantByToken(db: Db, linkToken: string) {
  const participant = await db.query.participants.findFirst({
    where: eq(participants.linkToken, linkToken),
  });
  if (!participant) return undefined;
  const [plan, answers] = await Promise.all([
    getPlanById(db, participant.planId),
    db.query.constraints.findFirst({
      where: and(
        eq(constraints.planId, participant.planId),
        eq(constraints.participantId, participant.id),
      ),
    }),
  ]);
  if (!plan) return undefined;
  return { participant, plan, answers };
}

export async function upsertConstraints(
  db: Db,
  planId: string,
  participantId: string,
  input: ConstraintsInput,
) {
  const values = {
    availableDates: input.availableDates,
    budgetMinor: input.budgetMinor,
    noGos: input.noGos,
    notes: input.notes,
  };
  await db
    .insert(constraints)
    .values({ planId, participantId, ...values })
    .onConflictDoUpdate({
      target: [constraints.planId, constraints.participantId],
      set: { ...values, updatedAt: sql`now()` },
    });
}

export async function getPlanView(db: Db, planId: string) {
  const [plan, people, rows, optionRows, voteRows] = await Promise.all([
    getPlanById(db, planId),
    db.query.participants.findMany({
      where: eq(participants.planId, planId),
      orderBy: asc(participants.createdAt),
    }),
    db.query.constraints.findMany({ where: eq(constraints.planId, planId) }),
    db.query.options.findMany({ where: eq(options.planId, planId), orderBy: [asc(options.createdAt), asc(options.id)] }),
    db
      .select({ optionId: votes.optionId, participantId: votes.participantId })
      .from(votes)
      .innerJoin(options, eq(options.id, votes.optionId))
      .where(eq(options.planId, planId)),
  ]);
  if (!plan) return undefined;
  const answers: (ParticipantConstraints & { notes: string })[] = rows.map((r) => ({
    participantId: r.participantId,
    availableDates: r.availableDates,
    budgetMinor: r.budgetMinor,
    noGos: r.noGos,
    notes: r.notes,
  }));
  const responded = new Set(rows.map((r) => r.participantId));
  return {
    plan,
    participants: people.map((p) => ({
      id: p.id,
      displayName: p.displayName,
      isOrganiser: p.isOrganiser,
      responded: responded.has(p.id),
    })),
    answers,
    options: optionRows.map((o) => ({
      id: o.id,
      title: o.title,
      description: o.description,
      date: o.date,
      venue: o.venue,
      costPerPersonMinor: o.costPerPersonMinor,
    })),
    votes: voteRows,
  };
}

async function lockPlan(tx: Tx, planId: string, mode: "update" | "share") {
  const [row] = await tx
    .select({
      plan: plans,
      optionCount: sql<number>`(select count(*) from ${options} where ${options.planId} = ${plans.id})::int`,
    })
    .from(plans)
    .where(eq(plans.id, planId))
    .for(mode, { of: plans });
  return row;
}

type NextStatus = (status: PlanStatus, optionCount: number) => PlanStatus;

async function applyStatus(tx: Tx, plan: PlanRow, optionCount: number, nextStatus: NextStatus) {
  const status = nextStatus(plan.status, optionCount);
  if (status !== plan.status) await tx.update(plans).set({ status }).where(eq(plans.id, plan.id));
}

export async function addOption(
  db: Db,
  planId: string,
  check: (plan: PlanRow, existing: number) => Guarded<OptionInput>,
  nextStatus: NextStatus,
): Promise<Guarded<OptionRow>> {
  return db.transaction(async (tx) => {
    const locked = await lockPlan(tx, planId, "update");
    if (!locked) return { ok: false, message: "Plan not found." };
    const checked = check(locked.plan, locked.optionCount);
    if (!checked.ok) return checked;
    const [row] = await tx.insert(options).values({ planId, ...checked.value }).returning();
    await applyStatus(tx, locked.plan, locked.optionCount + 1, nextStatus);
    return { ok: true, value: row! };
  });
}

export async function removeOption(
  db: Db,
  planId: string,
  optionId: string,
  check: (plan: PlanRow) => string | null,
  nextStatus: NextStatus,
): Promise<Guarded<null>> {
  return db.transaction(async (tx) => {
    const locked = await lockPlan(tx, planId, "update");
    if (!locked) return { ok: false, message: "Plan not found." };
    const error = check(locked.plan);
    if (error) return { ok: false, message: error };
    const deleted = await tx
      .delete(options)
      .where(and(eq(options.id, optionId), eq(options.planId, planId)))
      .returning({ id: options.id });
    if (deleted.length === 0) return { ok: false, message: "That option was already removed." };
    await applyStatus(tx, locked.plan, locked.optionCount - 1, nextStatus);
    return { ok: true, value: null };
  });
}

export async function setVote(
  db: Db,
  planId: string,
  optionId: string,
  participantId: string,
  on: boolean,
  check: (plan: PlanRow, option: OptionRow) => string | null,
): Promise<Guarded<null>> {
  return db.transaction(async (tx) => {
    const locked = await lockPlan(tx, planId, "share");
    const option = await tx.query.options.findFirst({ where: and(eq(options.id, optionId), eq(options.planId, planId)) });
    if (!locked || !option) return { ok: false, message: "That option was removed." };
    const error = check(locked.plan, option);
    if (error) return { ok: false, message: error };
    if (on) await tx.insert(votes).values({ optionId, participantId }).onConflictDoNothing();
    else await tx.delete(votes).where(and(eq(votes.optionId, optionId), eq(votes.participantId, participantId)));
    return { ok: true, value: null };
  });
}

export async function hitRateLimit(db: Db, key: string, windowStart: Date): Promise<number> {
  const [row] = await db
    .insert(rateLimits)
    .values({ key, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: [rateLimits.key, rateLimits.windowStart],
      set: { count: sql`${rateLimits.count} + 1` },
    })
    .returning({ count: rateLimits.count });
  return row!.count;
}

export async function pruneRateLimits(db: Db, before: Date) {
  await db.delete(rateLimits).where(lt(rateLimits.windowStart, before));
}
