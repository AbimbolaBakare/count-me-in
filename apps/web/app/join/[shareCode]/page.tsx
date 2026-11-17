import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { canJoin, PLAN_CLOSED_MESSAGE } from "@countmein/core";
import { getDb, getPlanByShareCode } from "@countmein/db";
import { JoinForm } from "@/components/JoinForm";
import { formatDate, PLAN_TYPE_LABEL } from "@/lib/format";
import { currentParticipant } from "@/lib/session";

type Props = { params: Promise<{ shareCode: string }> };

const getPlan = cache((shareCode: string) => getPlanByShareCode(getDb(), shareCode));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plan = await getPlan((await params).shareCode);
  return plan
    ? { title: `You're invited: ${plan.title}`, description: "Tap to say when you're free. No app needed." }
    : { title: "Invite not found" };
}

export default async function JoinPage({ params }: Props) {
  const { shareCode } = await params;
  const plan = await getPlan(shareCode);
  if (!plan) notFound();

  const me = await currentParticipant(plan.id);
  if (me) redirect(`/me/${me.token}`);

  return (
    <section>
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">{PLAN_TYPE_LABEL[plan.type]}</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{plan.title}</h1>
      <p className="mt-2 text-base text-muted">
        Sometime between {formatDate(plan.dateWindowStart)} and {formatDate(plan.dateWindowEnd)}
        {plan.area && <> · {plan.area}</>}
      </p>
      {!canJoin(plan.status) ? (
        <p className="mt-8 rounded-xl bg-card p-4 text-base">{PLAN_CLOSED_MESSAGE}</p>
      ) : (
        <>
          <p className="mt-8 text-base">Three quick questions: when you&apos;re free, your budget and any no-gos.</p>
          <div className="mt-6">
            <JoinForm shareCode={shareCode} />
          </div>
        </>
      )}
    </section>
  );
}
