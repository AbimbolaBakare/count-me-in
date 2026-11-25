import { z } from "zod";
import { buildIcs, lockedDetails } from "@countmein/core";
import { getDb, getOption, getParticipantNames, getPlanById } from "@countmein/db";
import { appUrl } from "@/lib/format";

export async function GET(_req: Request, { params }: { params: Promise<{ planId: string }> }) {
  const { planId } = await params;
  if (!z.uuid().safeParse(planId).success) return new Response("Not found", { status: 404 });

  const db = getDb();
  const plan = await getPlanById(db, planId);
  if (!plan?.lockedDate) return new Response("Not found", { status: 404 });

  const [people, option] = await Promise.all([
    getParticipantNames(db, planId),
    plan.lockedOptionId ? getOption(db, planId, plan.lockedOptionId) : undefined,
  ]);
  const locked = lockedDetails(plan, option ? [option] : [])!;
  const ics = buildIcs({
    uid: `${plan.id}@getcountmein.com`,
    title: locked.optionTitle ? `${plan.title}: ${locked.optionTitle}` : plan.title,
    date: locked.date,
    time: locked.time,
    timeZone: plan.timeZone,
    location: locked.place,
    description: [locked.description, `Who's in: ${people.map((p) => p.displayName).join(", ")}`].filter(Boolean).join("\n\n"),
    url: appUrl(`/plan/${plan.id}`),
    stamp: plan.lockedAt ?? new Date(),
  });

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="count-me-in.ics"`,
      "Cache-Control": "private, no-store",
    },
  });
}
