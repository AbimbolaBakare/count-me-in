import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  answerState,
  enumerateDates,
  findCommonDates,
  formatAmount,
  openWindow,
  ANSWERS_CLOSED_MESSAGE,
  PLAN_LOCKED_MESSAGE,
  PLAN_PASSED_MESSAGE,
  registerGrid,
  spendTiers,
  todayIn,
  type SpendTier,
} from "@countmein/core";
import { findParticipantByToken, getDb, getParticipantInPlan, getPlanView } from "@countmein/db";
import { ConstraintsForm } from "@/components/ConstraintsForm";
import { CopyLink } from "@/components/CopyLink";
import { PageHead, SectionTitle, Sheet } from "@/components/kit";
import { RegisterSection } from "@/components/plan/RegisterSection";
import { MarginNote } from "@/components/register/Marks";
import { RememberMe } from "@/components/RememberMe";
import { appUrl, formatDate, startedBy } from "@/lib/format";
import { viewerLocale } from "@/lib/locale";
import { getRememberedToken } from "@/lib/session";

export const metadata: Metadata = {
  title: "Your answers",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = {
  params: Promise<{ linkToken: string }>;
  searchParams: Promise<{ new?: string }>;
};

const TIER_LABEL: Record<SpendTier, string> = { cheap: "Keep it cheap", middle: "Middle of the road", treat: "Treat ourselves" };

export default async function MyAnswersPage({ params, searchParams }: Props) {
  const { linkToken } = await params;
  const { new: isNew } = await searchParams;
  const db = getDb();
  const [participant, viewer] = await Promise.all([findParticipantByToken(db, linkToken), viewerLocale()]);
  if (!participant) notFound();
  const [view, rememberedToken] = await Promise.all([getPlanView(db, participant.planId, { withShares: false }), getRememberedToken(participant.planId)]);
  if (!view) notFound();
  const { plan } = view;
  const answers = view.answers.find((a) => a.participantId === participant.id);
  const remembered = rememberedToken && rememberedToken !== linkToken ? await getParticipantInPlan(db, plan.id, rememberedToken) : undefined;

  const today = todayIn(plan.timeZone);
  const state = answerState(plan, today);
  const open = openWindow(plan, today);
  const best = open ? findCommonDates(view.answers, { window: open, limit: 5 }) : [];
  const organiser = view.participants.find((p) => p.isOrganiser)?.displayName;
  const answered = view.participants.filter((p) => p.responded).length;

  return (
    <section>
      <PageHead
        back={{ href: `/plan/${plan.id}`, label: "Back to the plan", icon: "back" }}
        number={plan.shareCode}
        title={plan.title}
        sub={startedBy(organiser, `${view.participants.length} in so far`)}
      />

      {rememberedToken !== linkToken && (
        <div className="mt-6">
          <RememberMe linkToken={linkToken} name={participant.displayName} current={remembered?.displayName} />
        </div>
      )}

      {isNew && participant.isOrganiser && (
        <MarginNote className="mt-5">Plan made. Add your own answers first, then share the link.</MarginNote>
      )}

      {state.kind === "open" && state.closesOn && (
        <MarginNote className="mt-5">Answers close {formatDate(state.closesOn, viewer.locale)}.</MarginNote>
      )}

      <div className="mt-8">
        {state.kind === "open" ? (
          <ConstraintsForm
            key={answers ? [answers.availableDates.join(), answers.budgetMinor, answers.noGos.join(), answers.notes].join("|") : "new"}
            viewer={viewer}
            linkToken={linkToken}
            currency={plan.currency}
            dates={enumerateDates(state.window)}
            answered={answered}
            total={view.participants.length}
            firstTime={!answers}
            tiers={spendTiers(view.options.map((o) => o.costPerPersonMinor)).map((t) => ({
              label: TIER_LABEL[t.tier],
              amount: formatAmount(t.minor, plan.currency),
            }))}
            defaults={{
              availableDates: answers?.availableDates ?? [],
              budget: answers?.budgetMinor == null ? "" : formatAmount(answers.budgetMinor, plan.currency),
              noGos: answers?.noGos.join(", ") ?? "",
              notes: answers?.notes ?? "",
            }}
            register={
              <RegisterSection
                grid={registerGrid(view.participants, view.answers, best)}
                names={new Map(view.participants.map((p) => [p.id, p.displayName]))}
                myId={participant.id}
                answers={state.kind}
                locale={viewer.locale}
              />
            }
          />
        ) : (
          <Sheet>
            <p>{state.kind === "locked" ? PLAN_LOCKED_MESSAGE : state.kind === "closed" ? ANSWERS_CLOSED_MESSAGE : PLAN_PASSED_MESSAGE}</p>
          </Sheet>
        )}
      </div>

      <section className="mt-10">
        <SectionTitle title="Your private link" hint="Save it to change your answers from another phone. Don't share it." />
        <div className="mt-4">
          <CopyLink url={appUrl(`/me/${linkToken}`)} label="Copy my link" />
        </div>
      </section>
    </section>
  );
}
