import { and, asc, eq, lt, sql } from "drizzle-orm";
import {
  generateLinkToken,
  generateShareCode,
  type ConstraintsInput,
  type CreatePlanInput,
  type LockInput,
  type OptionInput,
  type ParticipantConstraints,
  type PlanStatus,
  type ShareRow,
} from "@countmein/core";
import type { Db } from "./client";
import { constraints, groups, options, participants, plans, rateLimits, shares, votes } from "./schema";

export type PlanRow = typeof plans.$inferSelect;
export type ParticipantRow = typeof participants.$inferSelect;
export type OptionRow = typeof options.$inferSelect;

const shareColumns = { participantId: shares.participantId, amountMinor: shares.amountMinor, paidAt: shares.paidAt };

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
        answersCloseOn: input.answersCloseOn,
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

export async function joinPlan(
  db: Db,
  planId: string,
  displayName: string,
  check: (plan: PlanRow) => string | null,
): Promise<Guarded<ParticipantRow>> {
  return db.transaction(async (tx) => {
    const plan = await selectPlanForWrite(tx, planId, "share");
    if (!plan) return { ok: false, message: "Plan not found." };
    const error = check(plan);
    if (error) return { ok: false, message: error };
    const [participant] = await tx
      .insert(participants)
      .values({ planId, displayName, linkToken: generateLinkToken() })
      .returning();
    return { ok: true, value: participant! };
  });
}

export async function findParticipantByToken(db: Db, linkToken: string) {
  return db.query.participants.findFirst({ where: eq(participants.linkToken, linkToken) });
}

export async function getParticipantByToken(db: Db, linkToken: string) {
  const participant = await findParticipantByToken(db, linkToken);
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
  check: (plan: PlanRow) => Guarded<ConstraintsInput>,
): Promise<Guarded<null>> {
  return db.transaction(async (tx) => {
    const plan = await selectPlanForWrite(tx, planId, "share");
    if (!plan) return { ok: false, message: "Plan not found." };
    const checked = check(plan);
    if (!checked.ok) return checked;
    const values = {
      availableDates: checked.value.availableDates,
      budgetMinor: checked.value.budgetMinor,
      noGos: checked.value.noGos,
      notes: checked.value.notes,
    };
    await tx
      .insert(constraints)
      .values({ planId, participantId, ...values })
      .onConflictDoUpdate({
        target: [constraints.planId, constraints.participantId],
        set: { ...values, updatedAt: sql`now()` },
      });
    return { ok: true, value: null };
  });
}

export async function getPlanView(db: Db, planId: string, { withShares = true } = {}) {
  const [plan, people, rows, optionRows, voteRows, shareRows] = await Promise.all([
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
    withShares ? db.select(shareColumns).from(shares).where(eq(shares.planId, planId)) : Promise.resolve([] as ShareRow[]),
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
    shares: shareRows,
  };
}

async function selectPlanForWrite(tx: Tx, planId: string, mode: "update" | "share") {
  const [plan] = await tx.select().from(plans).where(eq(plans.id, planId)).for(mode);
  return plan;
}

async function selectPlanWithOptionCount(tx: Tx, planId: string) {
  const [row] = await tx
    .select({
      plan: plans,
      optionCount: sql<number>`(select count(*) from ${options} where ${options.planId} = ${plans.id})::int`,
    })
    .from(plans)
    .where(eq(plans.id, planId))
    .for("update", { of: plans });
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
    const locked = await selectPlanWithOptionCount(tx, planId);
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
    const locked = await selectPlanWithOptionCount(tx, planId);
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
    const plan = await selectPlanForWrite(tx, planId, "share");
    const option = await tx.query.options.findFirst({ where: and(eq(options.id, optionId), eq(options.planId, planId)) });
    if (!plan || !option) return { ok: false, message: "That option was removed." };
    const error = check(plan, option);
    if (error) return { ok: false, message: error };
    if (on) await tx.insert(votes).values({ optionId, participantId }).onConflictDoNothing();
    else await tx.delete(votes).where(and(eq(votes.optionId, optionId), eq(votes.participantId, participantId)));
    return { ok: true, value: null };
  });
}

export async function finalisePlan(
  db: Db,
  planId: string,
  check: (plan: PlanRow, planOptions: { id: string; date: string | null }[]) => Guarded<LockInput>,
): Promise<Guarded<null>> {
  return db.transaction(async (tx) => {
    const plan = await selectPlanForWrite(tx, planId, "update");
    if (!plan) return { ok: false, message: "Plan not found." };
    const planOptions = await tx.select({ id: options.id, date: options.date }).from(options).where(eq(options.planId, planId));
    const checked = check(plan, planOptions);
    if (!checked.ok) return checked;
    await tx
      .update(plans)
      .set({
        status: "locked",
        lockedDate: checked.value.date,
        lockedTime: checked.value.time,
        lockedOptionId: checked.value.optionId,
        lockedAt: sql`now()`,
      })
      .where(eq(plans.id, planId));
    return { ok: true, value: null };
  });
}

export async function getOption(db: Db, planId: string, optionId: string) {
  return db.query.options.findFirst({ where: and(eq(options.id, optionId), eq(options.planId, planId)) });
}

export async function setDeadline(
  db: Db,
  planId: string,
  check: (plan: PlanRow) => Guarded<string | null>,
): Promise<Guarded<null>> {
  return db.transaction(async (tx) => {
    const plan = await selectPlanForWrite(tx, planId, "update");
    if (!plan) return { ok: false, message: "Plan not found." };
    const checked = check(plan);
    if (!checked.ok) return checked;
    await tx.update(plans).set({ answersCloseOn: checked.value }).where(eq(plans.id, planId));
    return { ok: true, value: null };
  });
}

export async function saveSplit(
  db: Db,
  planId: string,
  check: (plan: PlanRow, participantIds: string[], existing: ShareRow[]) => Guarded<{ collectorId: string; shares: ShareRow[] }>,
): Promise<Guarded<null>> {
  return db.transaction(async (tx) => {
    const plan = await selectPlanForWrite(tx, planId, "update");
    if (!plan) return { ok: false, message: "Plan not found." };
    const rows = await tx
      .select({ id: participants.id, amountMinor: shares.amountMinor, paidAt: shares.paidAt })
      .from(participants)
      .leftJoin(shares, and(eq(shares.planId, planId), eq(shares.participantId, participants.id)))
      .where(eq(participants.planId, planId))
      .orderBy(asc(participants.createdAt));
    const existing: ShareRow[] = rows.flatMap((r) => (r.amountMinor === null ? [] : [{ participantId: r.id, amountMinor: r.amountMinor, paidAt: r.paidAt }]));
    const checked = check(
      plan,
      rows.map((r) => r.id),
      existing,
    );
    if (!checked.ok) return checked;
    await tx.delete(shares).where(eq(shares.planId, planId));
    await tx.insert(shares).values(checked.value.shares.map((s) => ({ planId, ...s })));
    await tx.update(plans).set({ splitCollectorId: checked.value.collectorId }).where(eq(plans.id, planId));
    return { ok: true, value: null };
  });
}

export async function setPaid(
  db: Db,
  planId: string,
  participantId: string,
  paid: boolean,
  check: (plan: PlanRow) => string | null,
): Promise<Guarded<null>> {
  return db.transaction(async (tx) => {
    const plan = await selectPlanForWrite(tx, planId, "share");
    if (!plan) return { ok: false, message: "Plan not found." };
    const error = check(plan);
    if (error) return { ok: false, message: error };
    const updated = await tx
      .update(shares)
      .set({ paidAt: paid ? sql`now()` : null })
      .where(and(eq(shares.planId, planId), eq(shares.participantId, participantId)))
      .returning({ participantId: shares.participantId });
    if (updated.length === 0) return { ok: false, message: "There's no share to mark yet." };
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
