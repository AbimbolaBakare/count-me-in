import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { findCommonDates, formatMoney, openWindow, PLAN_PASSED_MESSAGE, summarizeConstraints, todayIn } from "@countmein/core";
import { getDb, getPlanView } from "@countmein/db";
import { CopyLink } from "@/components/CopyLink";
import { PlanChat } from "@/components/PlanChat";
import { appUrl, formatDate, PLAN_TYPE_LABEL } from "@/lib/format";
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

  const open = openWindow(plan, todayIn(plan.timeZone));
  const best = open ? findCommonDates(answers, { window: open, limit: 5 }) : [];
  const summary = summarizeConstraints(answers);
  const nameOf = new Map(participants.map((p) => [p.id, p.displayName]));
  const inviteUrl = appUrl(`/join/${plan.shareCode}`);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    `${plan.title}: when are you free? Tap to say ${inviteUrl}`,
  )}`;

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

      <div className="rounded-2xl border border-line bg-card p-4">
        <h2 className="text-base font-bold">Invite friends</h2>
        <p className="mt-0.5 text-sm text-muted">Drop this in the group chat.</p>
        <a
          href={whatsapp}
          className="mt-3 flex h-12 items-center justify-center rounded-xl bg-ok text-base font-semibold text-white"
        >
          Share on WhatsApp
        </a>
        <div className="mt-3">
          <CopyLink url={inviteUrl} />
        </div>
      </div>

      {myId && <PlanChat planId={plan.id} isOrganiser={isOrganiser} currency={plan.currency} />}

      <div>
        <h2 className="text-xl font-bold">Best dates so far</h2>
        {best.length === 0 ? (
          <p className="mt-2 text-base text-muted">
            {open ? "No dates yet. They'll show up as people answer." : PLAN_PASSED_MESSAGE}
          </p>
        ) : (
          <ol className="mt-3 space-y-2">
            {best.map((d) => (
              <li key={d.date} className="rounded-xl border border-line bg-card p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-lg font-bold">{formatDate(d.date)}</span>
                  <span className={`text-sm font-semibold ${d.everyone ? "text-ok" : "text-muted"}`}>
                    {d.everyone ? "Everyone" : `${d.count} of ${summary.responded}`}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {d.available.map((id) => nameOf.get(id) ?? "Someone").join(", ")}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold">
          Who&apos;s in <span className="text-muted">({participants.length})</span>
        </h2>
        <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-card">
          {participants.map((p) => (
            <li key={p.id} className="flex items-center justify-between px-4 py-3 text-base">
              <span>
                {p.displayName}
                {p.isOrganiser && <span className="ml-2 text-xs text-muted">organiser</span>}
                {p.id === myId && <span className="ml-2 text-xs text-brand">you</span>}
              </span>
              <span className={`text-sm ${p.responded ? "text-ok" : "text-muted"}`}>
                {p.responded ? "Answered" : "Waiting"}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {isOrganiser && summary.budget && (
        <div>
          <h2 className="text-xl font-bold">Budget</h2>
          <p className="mt-2 text-base">
            Lowest {formatMoney(summary.budget.lowestMinor, plan.currency)} · middle{" "}
            {formatMoney(summary.budget.medianMinor, plan.currency)} per person
          </p>
          {summary.budget.withoutBudget > 0 && (
            <p className="mt-1 text-sm text-muted">{summary.budget.withoutBudget} didn&apos;t give a budget.</p>
          )}
        </div>
      )}

      {summary.noGos.length > 0 && (
        <div>
          <h2 className="text-xl font-bold">No-gos</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {summary.noGos.map((n) => (
              <li key={n.text} className="rounded-full bg-brand-soft px-3 py-1 text-sm">
                {n.text}
                {n.count > 1 && <span className="ml-1 text-muted">×{n.count}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {myId && token && (
        <Link href={`/me/${token}`} className="block text-center text-base font-semibold underline underline-offset-4">
          Change my answers
        </Link>
      )}
    </section>
  );
}
