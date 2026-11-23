import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  answerState,
  enumerateDates,
  formatAmount,
  PLAN_LOCKED_MESSAGE,
  PLAN_PASSED_MESSAGE,
  todayIn,
} from "@countmein/core";
import { getDb, getParticipantByToken } from "@countmein/db";
import { ConstraintsForm } from "@/components/ConstraintsForm";
import { CopyLink } from "@/components/CopyLink";
import { RememberMe } from "@/components/RememberMe";
import { appUrl } from "@/lib/format";
import { currentParticipant, getRememberedToken } from "@/lib/session";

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
  const rememberedToken = await getRememberedToken(plan.id);
  const remembered = rememberedToken && rememberedToken !== linkToken ? await currentParticipant(plan.id) : undefined;

  return (
    <section>
      <Link href={`/plan/${plan.id}`} className="text-sm text-muted underline underline-offset-4">
        ← {plan.title}
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Hi {participant.displayName}</h1>

      {rememberedToken !== linkToken && (
        <RememberMe linkToken={linkToken} name={participant.displayName} current={remembered?.participant.displayName} />
      )}

      {isNew && participant.isOrganiser && (
        <div className="mt-4 rounded-xl bg-ok-soft p-4 text-sm">
          Plan created. Add your own answers first, then share the invite from the plan page.
        </div>
      )}

      <div className="mt-4 rounded-xl border border-line bg-card p-4">
        <p className="text-sm font-semibold">Your private link</p>
        <p className="mt-0.5 text-sm text-muted">Save it to change your answers from another phone. Don&apos;t share it.</p>
        <div className="mt-3">
          <CopyLink url={appUrl(`/me/${linkToken}`)} label="Copy my link" />
        </div>
      </div>

      <div className="mt-8">
        {state.kind === "open" ? (
          <ConstraintsForm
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
          <p className="rounded-xl bg-card p-4 text-base">
            {state.kind === "locked" ? PLAN_LOCKED_MESSAGE : PLAN_PASSED_MESSAGE}
          </p>
        )}
      </div>
    </section>
  );
}
