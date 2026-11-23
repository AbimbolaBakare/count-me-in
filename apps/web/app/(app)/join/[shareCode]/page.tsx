import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { canJoin, PLAN_CLOSED_MESSAGE } from "@countmein/core";
import { getDb, getParticipantNames, getPlanByShareCode } from "@countmein/db";
import { JoinForm } from "@/components/JoinForm";
import { AvatarStack, Card } from "@/components/kit";
import { formatRange, PLAN_TYPE_LABEL } from "@/lib/format";
import { viewerLocale } from "@/lib/locale";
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

  const [me, people, { locale }] = await Promise.all([
    currentParticipant(plan.id),
    getParticipantNames(getDb(), plan.id),
    viewerLocale(),
  ]);
  if (me) redirect(`/me/${me.token}`);
  const organiser = people.find((p) => p.isOrganiser)?.displayName;

  return (
    <section className="space-y-8">
      <div className="rotate-[-1.5deg] rounded-[32px] bg-card p-6 text-on-card shadow-[0_30px_60px_-36px_rgb(0_0_0/0.5)]">
        <p className="text-[12px] font-bold tracking-[0.16em] text-on-card-muted">
          {organiser ? `${organiser.toUpperCase()} INVITED YOU` : "YOU'RE INVITED"} · {PLAN_TYPE_LABEL[plan.type].toUpperCase()}
        </p>
        <h1 className="mt-3 font-display text-[40px] leading-[1] font-extrabold tracking-[-0.035em] text-balance">{plan.title}</h1>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-on-card/20 pt-4 text-[15px] font-semibold">
          <span>Sometime {formatRange(plan.dateWindowStart, plan.dateWindowEnd, locale)}</span>
          {plan.area && <span>{plan.area}</span>}
        </div>
        {people.length > 0 && (
          <div className="mt-4 flex items-center gap-3 text-[14px] text-on-card-muted">
            <AvatarStack names={people.map((p) => p.displayName)} />
            <span>{whoIsIn(people.map((p) => p.displayName))}</span>
          </div>
        )}
      </div>

      {!canJoin(plan.status) ? (
        <Card>
          <p className="text-base">{PLAN_CLOSED_MESSAGE}</p>
        </Card>
      ) : (
        <div>
          <p className="text-[17px] leading-[1.5] text-muted">
            Three quick questions: when you&apos;re free, what you can spend and any no-gos. About 30 seconds, no account.
          </p>
          <div className="mt-6">
            <JoinForm shareCode={shareCode} />
          </div>
        </div>
      )}
    </section>
  );
}

function whoIsIn(names: string[]): string {
  if (names.length === 1) return `${names[0]} is in`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are in`;
  const others = names.length - 2;
  return `${names[0]}, ${names[1]} and ${others} ${others === 1 ? "other" : "others"} are in`;
}
