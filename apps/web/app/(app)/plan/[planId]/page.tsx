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
  registerGrid,
  splitSummary,
  summarizeConstraints,
  tallyVotes,
  todayIn,
} from "@countmein/core";
import { getDb, getPlanView } from "@countmein/db";
import { button, PageHead, primaryButtonClass, Sheet, SheetTitle, StatusLabel } from "@/components/kit";
import { PlanChat } from "@/components/PlanChat";
import { BudgetSummary, NoGos } from "@/components/plan/AnswerSummary";
import { InviteCard } from "@/components/plan/InviteCard";
import { LockedPlan } from "@/components/plan/LockedPlan";
import { LockPlan } from "@/components/plan/LockPlan";
import { Options } from "@/components/plan/Options";
import { Tally } from "@/components/register/Tally";
import { FormMessage } from "@/components/ui";
import { formatDate, formatRange, optionMeta, PLAN_TYPE_LABEL, startedBy } from "@/lib/format";
import { RegisterSection } from "@/components/plan/RegisterSection";
import { Deadline } from "@/components/plan/Deadline";
import { SplitSection } from "@/components/plan/SplitSection";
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

  const organiser = participants.find((p) => p.isOrganiser)?.displayName ?? null;
  const answered = participants.filter((p) => p.responded).length;
  const meAnswered = participants.find((p) => p.id === myId)?.responded ?? false;
  const state = answerState(plan, today);
  const canAnswer = state.kind === "open";
  const split = splitSummary(view.shares, plan.splitCollectorId, myId);
  const tallies = tallyVotes(view.options, view.votes);
  const locked = lockedDetails(plan, view.options);
  const closed = isLocked(plan);
  const inviteFirst = !closed && isOrganiser && participants.length === 1;
  const canLock = isOrganiser && !closed && open !== null;

  return (
    <section className="space-y-12">
      <div>
        <PageHead
          number={plan.shareCode}
          title={plan.title}
          sub={startedBy(organiser, `${participants.length} in so far`, formatRange(plan.dateWindowStart, plan.dateWindowEnd, locale), plan.area)}
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <StatusLabel status={plan.status} type={PLAN_TYPE_LABEL[plan.type]} />
          <span className="flex items-center gap-2 text-pen">
            <Tally count={answered} height={18} label={`${answered} of ${participants.length} answered`} />
            <span className="text-[12px] text-muted">
              {answered} of {participants.length} answered
            </span>
          </span>
        </div>
        {!closed && (
          <div className="mt-1">
            <Deadline
              planId={plan.id}
              closesOn={plan.answersCloseOn}
              label={plan.answersCloseOn ? formatDate(plan.answersCloseOn, locale) : null}
              closed={state.kind === "closed"}
              canChange={isOrganiser}
              min={today}
              max={plan.dateWindowEnd}
            />
          </div>
        )}
        {saved && (
          <div className="mt-4">
            <FormMessage tone="ok" message="Saved. You're in." />
          </div>
        )}
      </div>

      {locked && (
        <LockedPlan
          planId={plan.id}
          planTitle={plan.title}
          details={locked}
          currency={plan.currency}
          names={participants.map((p) => (p.id === myId ? "you" : p.displayName))}
          lockedBy={organiser}
          lockedAt={plan.lockedAt}
          timeZone={plan.timeZone}
          locale={locale}
          share={
            split?.mine
              ? { ...split.mine, collector: split.viewerCollects ? null : (names.get(split.collectorId ?? "") ?? organiser ?? "the organiser") }
              : null
          }
        />
      )}

      {closed && (
        <SplitSection
          planId={plan.id}
          currency={plan.currency}
          people={participants}
          names={names}
          shares={view.shares}
          split={split}
          viewer={me ? { participantId: me.participant.id, isOrganiser } : undefined}
          suggestedEachMinor={locked?.costMinor ?? null}
        />
      )}

      {!myId && !closed && (
        <Sheet highlight>
          <SheetTitle>Want in?</SheetTitle>
          <p className="mt-1 text-[14px] text-muted">Say when you&apos;re free. About 30 seconds, no account.</p>
          <Link href={`/join/${plan.shareCode}`} className={`${primaryButtonClass} mt-4`}>
            Count me in
          </Link>
        </Sheet>
      )}

      {myId && token && !meAnswered && canAnswer && (
        <Sheet highlight>
          <SheetTitle>Your turn</SheetTitle>
          <p className="mt-1 text-[14px] text-muted">Tick your free days so the plan can work for you too.</p>
          <Link href={`/me/${token}`} className={`${primaryButtonClass} mt-4`}>
            Tick my days
          </Link>
        </Sheet>
      )}

      {inviteFirst && <InviteCard title={plan.title} shareCode={plan.shareCode} prominent />}

      {!closed && (
        <RegisterSection
          grid={registerGrid(participants, answers, best)}
          names={names}
          myId={myId}
          answers={state.kind}
          locale={locale}
        />
      )}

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

      {myId && <PlanChat planId={plan.id} isOrganiser={isOrganiser} locked={closed} currency={plan.currency} locale={locale} />}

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
