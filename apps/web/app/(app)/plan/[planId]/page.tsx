import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import {
  answerState,
  enumerateDates,
  findCommonDates,
  isLockable,
  isLocked,
  lockedDetails,
  openWindow,
  summarizeConstraints,
  tallyVotes,
  todayIn,
} from "@countmein/core";
import { getDb, getPlanView } from "@countmein/db";
import { PlanChat } from "@/components/PlanChat";
import { BudgetSummary, NoGos } from "@/components/plan/AnswerSummary";
import { BestDates } from "@/components/plan/BestDates";
import { InviteCard } from "@/components/plan/InviteCard";
import { LockedPlan } from "@/components/plan/LockedPlan";
import { LockPlan } from "@/components/plan/LockPlan";
import { Options } from "@/components/plan/Options";
import { WhoIsIn } from "@/components/plan/WhoIsIn";
import { formatRange, optionMeta, PLAN_TYPE_LABEL } from "@/lib/format";
import { AvatarStack, button, Card, primaryButtonClass, ProgressBar, StatusPill, TypePill } from "@/components/kit";
import { FormMessage } from "@/components/ui";
import { viewerLocale } from "@/lib/locale";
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

  const [view, me, { locale }] = await Promise.all([getPlanView(getDb(), planId), currentParticipant(planId), viewerLocale()]);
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

  const answered = participants.filter((p) => p.responded).length;
  const meAnswered = participants.find((p) => p.id === myId)?.responded ?? false;
  const canAnswer = answerState(plan, today).kind === "open";
  const tallies = tallyVotes(view.options, view.votes);
  const locked = lockedDetails(plan, view.options);
  const closed = isLocked(plan);
  const inviteFirst = !closed && isOrganiser && participants.length === 1;
  const canLock = isOrganiser && !closed && open !== null;

  return (
    <section className="space-y-10">
      <header>
        <div className="flex flex-wrap gap-2">
          <TypePill label={PLAN_TYPE_LABEL[plan.type]} />
          <StatusPill status={plan.status} />
        </div>
        <h1 className="mt-4 font-display text-[44px] leading-[0.98] font-extrabold tracking-[-0.04em] text-balance">{plan.title}</h1>
        <p className="mt-3 text-[17px] text-muted">
          {formatRange(plan.dateWindowStart, plan.dateWindowEnd, locale)}
          {plan.area && <> · {plan.area}</>}
        </p>
        <div className="mt-5 flex items-center gap-3">
          <AvatarStack names={participants.map((p) => p.displayName)} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              {answered} of {participants.length} answered
            </p>
            <div className="mt-1.5">
              <ProgressBar value={answered} total={participants.length} />
            </div>
          </div>
        </div>
      </header>

      {saved && <FormMessage tone="ok" message="Saved. You're in." />}

      {locked && (
        <LockedPlan
          planId={plan.id}
          planTitle={plan.title}
          details={locked}
          currency={plan.currency}
          names={participants.map((p) => p.displayName)}
          locale={locale}
        />
      )}

      {!myId && !closed && (
        <Card highlight>
          <p className="font-display text-[22px] font-extrabold tracking-tight">Want in?</p>
          <p className="mt-1 text-[15px] text-muted">Say when you&apos;re free. About 30 seconds, no account.</p>
          <Link href={`/join/${plan.shareCode}`} className={`${primaryButtonClass} mt-4`}>
            Count me in
          </Link>
        </Card>
      )}

      {myId && token && !meAnswered && canAnswer && (
        <Card highlight>
          <p className="font-display text-[22px] font-extrabold tracking-tight">Your turn</p>
          <p className="mt-1 text-[15px] text-muted">Add your free days and budget so the plan can work for you too.</p>
          <Link href={`/me/${token}`} className={`${primaryButtonClass} mt-4`}>
            Add my answers
          </Link>
        </Card>
      )}

      {inviteFirst && <InviteCard title={plan.title} shareCode={plan.shareCode} prominent />}

      <Options
        plan={plan}
        today={today}
        tallies={tallies}
        answers={answers}
        myId={myId}
        isOrganiser={isOrganiser}
        dates={open ? enumerateDates(open) : []}
        nameOf={nameOf}
        locale={locale}
      />

      {!closed && <BestDates locale={locale} best={best} windowOpen={open !== null} responded={summary.responded} nameOf={nameOf} />}

      {canLock && open && (
        <LockPlan
          planId={plan.id}
          planTitle={plan.title}
          choices={tallies
            .filter(({ option }) => isLockable(option, plan, today))
            .map(({ option, voterIds }) => ({
              id: option.id,
              title: option.title,
              date: option.date,
              votes: voterIds.length,
              detail: optionMeta(option, plan.currency, locale),
            }))}
          dates={enumerateDates(open)}
          suggestedDate={best[0]?.date ?? null}
          locale={locale}
        />
      )}

      {myId && <PlanChat planId={plan.id} isOrganiser={isOrganiser} currency={plan.currency} locale={locale} />}

      <WhoIsIn participants={participants} myId={myId} />

      {isOrganiser && summary.budget && <BudgetSummary budget={summary.budget} currency={plan.currency} />}

      {summary.noGos.length > 0 && <NoGos noGos={summary.noGos} />}

      {!inviteFirst && !closed && <InviteCard title={plan.title} shareCode={plan.shareCode} prominent={false} />}

      {myId && token && meAnswered && !closed && (
        <Link href={`/me/${token}`} className={`${button("secondary", "md")} w-full`}>
          Change my answers
        </Link>
      )}
    </section>
  );
}
