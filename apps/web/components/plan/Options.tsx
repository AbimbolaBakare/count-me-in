import {
  canAddOption,
  checkBudgetFit,
  optionsBlocker,
  voteBlocker,
  type DatedPlan,
  type IsoDate,
  type OptionTally,
  type ParticipantConstraints,
} from "@countmein/core";
import { SectionTitle } from "@/components/kit";
import { MarkerBand } from "@/components/register/Marks";
import { Tick } from "@/components/register/Tick";
import { optionMeta } from "@/lib/format";
import { AddOptionForm } from "./AddOptionForm";
import { RemoveOptionButton, VoteButton } from "./OptionControls";

const letter = (i: number) => String.fromCharCode(65 + (i % 26));

export function Options({
  plan,
  today,
  tallies,
  answers,
  myId,
  isOrganiser,
  dates,
  nameOf,
  locale,
}: {
  plan: DatedPlan & { id: string; currency: string };
  today: IsoDate;
  tallies: OptionTally[];
  answers: ParticipantConstraints[];
  myId?: string;
  isOrganiser: boolean;
  dates: IsoDate[];
  nameOf: (id: string) => string;
  locale: string;
}) {
  if (tallies.length === 0 && (!isOrganiser || plan.status === "locked")) return null;
  const canRemove = optionsBlocker(plan, { isOrganiser }) === null;

  return (
    <section>
      <SectionTitle
        title="Options"
        hint={tallies.length === 0 ? "Add a few ideas for everyone to vote on." : "Vote for every option you'd be happy with."}
      />
      {tallies.length > 0 && (
        <ol>
          {tallies.map(({ option, voterIds, leading }, i) => {
            const voted = !!myId && voterIds.includes(myId);
            const fit = isOrganiser && option.costPerPersonMinor ? checkBudgetFit(option.costPerPersonMinor, answers) : null;
            const meta = optionMeta(option, plan.currency, locale);
            return (
              <li key={option.id} className="border-b border-line py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-head text-[19px] leading-tight font-bold">
                      <span className="mr-1.5 text-muted">{letter(i)}.</span>
                      {leading ? <MarkerBand>{option.title}</MarkerBand> : option.title}
                    </h3>
                    {meta && <p className="mt-1 text-[13px] text-muted">{meta}</p>}
                    {option.description && <p className="mt-2 text-[14px]">{option.description}</p>}
                  </div>
                  {myId && (
                    <VoteButton
                      planId={plan.id}
                      optionId={option.id}
                      voted={voted}
                      count={voterIds.length}
                      disabledReason={voteBlocker(plan, option, today, !voted)}
                    />
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="flex gap-0.5 text-pen" aria-hidden>
                    {voterIds.slice(0, 12).map((id) => (
                      <Tick key={id} size={15} />
                    ))}
                  </span>
                  <span className="sr-only">
                    {voterIds.length} {voterIds.length === 1 ? "vote" : "votes"}:
                  </span>
                  <span className="font-hand text-[17px] text-pen">{voterIds.length ? voterIds.map(nameOf).join(", ") : <span className="text-faint">no votes yet</span>}</span>
                </div>
                {fit && !fit.fits && (
                  <p className="mt-1 text-[13px] font-medium text-red">
                    Over budget for {fit.over.length} {fit.over.length === 1 ? "person" : "people"}
                  </p>
                )}
                {canRemove && <RemoveOptionButton planId={plan.id} optionId={option.id} />}
              </li>
            );
          })}
        </ol>
      )}
      {canAddOption(plan, { isOrganiser }, tallies.length) && (
        <AddOptionForm locale={locale} planId={plan.id} currency={plan.currency} dates={dates} startOpen={tallies.length === 0} />
      )}
    </section>
  );
}
