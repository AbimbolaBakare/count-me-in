import { and, asc, eq, lt, sql } from "drizzle-orm";
import {
  generateLinkToken,
  generateShareCode,
  type ConstraintsInput,
  type CreatePlanInput,
  type ParticipantConstraints,
} from "@countmein/core";
import type { Db } from "./client";
import { constraints, groups, participants, plans, rateLimits } from "./schema";

export type PlanRow = typeof plans.$inferSelect;
export type ParticipantRow = typeof participants.$inferSelect;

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
  const [plan, people, rows] = await Promise.all([
    getPlanById(db, planId),
    db.query.participants.findMany({
      where: eq(participants.planId, planId),
      orderBy: asc(participants.createdAt),
    }),
    db.query.constraints.findMany({ where: eq(constraints.planId, planId) }),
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
  };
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
