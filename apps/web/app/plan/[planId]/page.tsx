import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { enumerateDates, findCommonDates, openWindow, summarizeConstraints, tallyVotes, todayIn } from "@countmein/core";
import { getDb, getPlanView } from "@countmein/db";
import { PlanChat } from "@/components/PlanChat";
import { BudgetSummary, NoGos } from "@/components/plan/AnswerSummary";
import { BestDates } from "@/components/plan/BestDates";
import { InviteCard } from "@/components/plan/InviteCard";
import { Options } from "@/components/plan/Options";
import { WhoIsIn } from "@/components/plan/WhoIsIn";
import { formatDate, PLAN_TYPE_LABEL } from "@/lib/format";
import { currentParticipant } from "@/lib/session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

type Props = {
  params: Promise<{ planId: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export default async function PlanPage({ params, searchParams }: Props) {
  const { planId } = await params;
  const { saved } = await searchParams;
  if (!z.uuid().safeParse(planId).success) notFound();

  const [view, me] = await Promise.all([getPlanView(getDb(), planId), currentParticipant(planId)]);
  if (!view) notFound();
  const { plan, participants, answers } = view;
  const myId = me?.participant.id;
  const token = me?.token;
  const isOrganiser = me?.participant.isOrganiser ?? false;

  const today = todayIn(plan.timeZone);
  const open = openWindow(plan, today);
  const best = open ? findCommonDates(answers, { window: open, limit: 5 }) : [];
  const summary = summarizeConstraints(answers);
  const names = new Map(participants.map((p) => [p.id, p.displayName]));
  const nameOf = (id: string) => names.get(id) ?? "Someone";

  return (
    <section className="space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">
          {PLAN_TYPE_LABEL[plan.type]} · {plan.status}
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{plan.title}</h1>
        <p className="mt-2 text-base text-muted">
          {formatDate(plan.dateWindowStart)} – {formatDate(plan.dateWindowEnd)}
          {plan.area && <> · {plan.area}</>}
        </p>
      </header>

      {saved && <p className="rounded-xl bg-ok-soft p-4 text-sm">Saved. You&apos;re in.</p>}

      {!myId && (
        <Link
          href={`/join/${plan.shareCode}`}
          className="flex h-14 items-center justify-center rounded-2xl bg-brand text-lg font-semibold text-brand-ink"
        >
          Count me in
        </Link>
      )}

      <InviteCard title={plan.title} shareCode={plan.shareCode} />

      {myId && <PlanChat planId={plan.id} isOrganiser={isOrganiser} currency={plan.currency} />}

      <Options
        plan={plan}
        today={today}
        tallies={tallyVotes(view.options, view.votes)}
        answers={answers}
        myId={myId}
        isOrganiser={isOrganiser}
        dates={open ? enumerateDates(open) : []}
        nameOf={nameOf}
      />

      <BestDates best={best} windowOpen={open !== null} responded={summary.responded} nameOf={nameOf} />

      <WhoIsIn participants={participants} myId={myId} />

      {isOrganiser && summary.budget && <BudgetSummary budget={summary.budget} currency={plan.currency} />}

      {summary.noGos.length > 0 && <NoGos noGos={summary.noGos} />}

      {myId && token && (
        <Link href={`/me/${token}`} className="block text-center text-base font-semibold underline underline-offset-4">
          Change my answers
        </Link>
      )}
    </section>
  );
}
