import {
  canAddOption,
  checkBudgetFit,
  formatOptionCost,
  optionsBlocker,
  voteBlocker,
  type DatedPlan,
  type IsoDate,
  type OptionTally,
  type ParticipantConstraints,
} from "@countmein/core";
import { AvatarStack, Badge, Card, SectionTitle } from "@/components/kit";
import { formatDate } from "@/lib/format";
import { AddOptionForm } from "./AddOptionForm";
import { RemoveOptionButton, VoteButton } from "./OptionControls";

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
  if (tallies.length === 0 && !isOrganiser) return null;
  const canRemove = optionsBlocker(plan, { isOrganiser }) === null;

  return (
    <section>
      <SectionTitle
        title="Options"
        hint={tallies.length === 0 ? "Add a few ideas for everyone to vote on." : "Vote for every option you'd be happy with."}
      />

      {tallies.length > 0 && (
        <ol className="mt-4 space-y-3">
          {tallies.map(({ option, voterIds, leading }) => {
            const voted = !!myId && voterIds.includes(myId);
            const fit = isOrganiser && option.costPerPersonMinor ? checkBudgetFit(option.costPerPersonMinor, answers) : null;
            const meta = [option.date && formatDate(option.date, locale), option.venue, formatOptionCost(option.costPerPersonMinor, plan.currency)].filter(Boolean);
            return (
              <li key={option.id}>
                <Card highlight={leading}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {leading && (
                        <div className="mb-2">
                          <Badge>Leading</Badge>
                        </div>
                      )}
                      <h3 className="font-display text-[22px] leading-tight font-extrabold tracking-tight">{option.title}</h3>
                      {meta.length > 0 && <p className="mt-1 text-[15px] font-medium text-muted">{meta.join(" · ")}</p>}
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
                  {option.description && <p className="mt-3 text-[15px] leading-[1.5]">{option.description}</p>}
                  <div className="mt-4 flex items-center gap-3 border-t border-dashed border-line pt-3">
                    {voterIds.length > 0 ? (
                      <>
                        <AvatarStack names={voterIds.map(nameOf)} max={4} />
                        <span className="min-w-0 truncate text-[13px] text-muted">{voterIds.map(nameOf).join(", ")}</span>
                      </>
                    ) : (
                      <span className="text-[13px] text-muted">No votes yet</span>
                    )}
                  </div>
                  {fit && !fit.fits && (
                    <p className="mt-2 text-[13px] font-medium text-danger">
                      Over budget for {fit.over.length} {fit.over.length === 1 ? "person" : "people"}
                    </p>
                  )}
                  {canRemove && <RemoveOptionButton planId={plan.id} optionId={option.id} />}
                </Card>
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
