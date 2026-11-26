import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { canJoin, PLAN_CLOSED_MESSAGE } from "@countmein/core";
import { getDb, getParticipantNames, getPlanByShareCode } from "@countmein/db";
import { JoinForm } from "@/components/JoinForm";
import { NameList, PageHead, Sheet } from "@/components/kit";
import { Tally } from "@/components/register/Tally";
import { formatRange, PLAN_TYPE_LABEL, startedBy } from "@/lib/format";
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
    <section>
      <PageHead
        number={shareCode}
        title={plan.title}
        sub={startedBy(organiser, PLAN_TYPE_LABEL[plan.type], formatRange(plan.dateWindowStart, plan.dateWindowEnd, locale), plan.area)}
      />

      {people.length > 0 && (
        <div className="mt-6 border-t-2 border-ink pt-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] text-muted">In so far</p>
            <span className="flex items-center gap-2 text-pen">
              <Tally count={people.length} height={20} />
              <span className="font-hand text-[18px]">{people.length} in</span>
            </span>
          </div>
          <NameList names={people.map((p) => p.displayName)} className="mt-1" />
        </div>
      )}

      {!canJoin(plan.status) ? (
        <Sheet className="mt-8">
          <p>{PLAN_CLOSED_MESSAGE}</p>
        </Sheet>
      ) : (
        <div className="mt-8">
          <p className="text-[15px] leading-[1.7] text-muted">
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
