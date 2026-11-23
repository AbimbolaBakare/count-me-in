import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { answerState, enumerateDates, formatAmount, PLAN_LOCKED_MESSAGE, PLAN_PASSED_MESSAGE, todayIn } from "@countmein/core";
import { getDb, getParticipantByToken, getParticipantInPlan } from "@countmein/db";
import { ConstraintsForm } from "@/components/ConstraintsForm";
import { CopyLink } from "@/components/CopyLink";
import { Card, PageTitle } from "@/components/kit";
import { RememberMe } from "@/components/RememberMe";
import { appUrl, formatRange } from "@/lib/format";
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

export default async function MyAnswersPage({ params, searchParams }: Props) {
  const { linkToken } = await params;
  const { new: isNew } = await searchParams;
  const found = await getParticipantByToken(getDb(), linkToken);
  if (!found) notFound();
  const { participant, plan, answers } = found;
  const state = answerState(plan, todayIn(plan.timeZone));
  const [rememberedToken, viewer] = await Promise.all([getRememberedToken(plan.id), viewerLocale()]);
  const remembered =
    rememberedToken && rememberedToken !== linkToken ? await getParticipantInPlan(getDb(), plan.id, rememberedToken) : undefined;

  return (
    <section className="space-y-8">
      <Link href={`/plan/${plan.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-text">
        <span aria-hidden>←</span> {plan.title}
      </Link>

      {rememberedToken !== linkToken && (
        <RememberMe linkToken={linkToken} name={participant.displayName} current={remembered?.displayName} />
      )}

      {isNew && participant.isOrganiser && (
        <p className="rounded-2xl bg-ok-soft px-4 py-3 text-sm font-medium text-ok" role="status">
          Plan created. Add your own answers first, then share the invite from the plan page.
        </p>
      )}

      <PageTitle
        eyebrow={plan.title}
        title={`Hi ${participant.displayName}`}
        sub={`The plan is sometime ${formatRange(plan.dateWindowStart, plan.dateWindowEnd, viewer.locale)}${plan.area ? ` around ${plan.area}` : ""}.`}
      />

      {state.kind === "open" ? (
        <ConstraintsForm
          key={answers?.updatedAt.toISOString() ?? "new"}
          viewer={viewer}
          linkToken={linkToken}
          currency={plan.currency}
          dates={enumerateDates(state.window)}
          defaults={{
            availableDates: answers?.availableDates ?? [],
            budget: answers?.budgetMinor == null ? "" : formatAmount(answers.budgetMinor, plan.currency),
            noGos: answers?.noGos.join(", ") ?? "",
            notes: answers?.notes ?? "",
          }}
        />
      ) : (
        <Card>
          <p className="text-base">{state.kind === "locked" ? PLAN_LOCKED_MESSAGE : PLAN_PASSED_MESSAGE}</p>
        </Card>
      )}

      <Card>
        <p className="font-display text-[18px] font-bold">Your private link</p>
        <p className="mt-0.5 text-sm text-muted">Save it to change your answers from another phone. Don&apos;t share it.</p>
        <div className="mt-4">
          <CopyLink url={appUrl(`/me/${linkToken}`)} label="Copy my link" />
        </div>
      </Card>
    </section>
  );
}
