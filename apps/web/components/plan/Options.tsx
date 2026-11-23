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
}: {
  plan: DatedPlan & { id: string; currency: string };
  today: IsoDate;
  tallies: OptionTally[];
  answers: ParticipantConstraints[];
  myId?: string;
  isOrganiser: boolean;
  dates: IsoDate[];
  nameOf: (id: string) => string;
}) {
  const planId = plan.id;
  const canRemove = optionsBlocker(plan, { isOrganiser }) === null;
  if (tallies.length === 0 && !isOrganiser) return null;

  return (
    <div>
      <h2 className="text-xl font-bold">Options</h2>
      <p className="mt-0.5 text-sm text-muted">
        {tallies.length === 0 ? "Add a few ideas for everyone to vote on." : "Vote for every option you'd be happy with."}
      </p>

      {tallies.length > 0 && (
        <ol className="mt-3 space-y-2">
          {tallies.map(({ option, voterIds, leading }) => {
            const fit = isOrganiser && option.costPerPersonMinor ? checkBudgetFit(option.costPerPersonMinor, answers) : null;
            const voted = !!myId && voterIds.includes(myId);
            const meta = [
              option.date && formatDate(option.date),
              option.venue,
              formatOptionCost(option.costPerPersonMinor, plan.currency),
            ].filter(Boolean);
            return (
              <li key={option.id} className="rounded-xl border border-line bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-lg font-bold leading-snug">
                      {option.title}
                      {leading && <span className="ml-2 align-middle text-xs font-semibold text-ok">Leading</span>}
                    </p>
                    {meta.length > 0 && <p className="mt-0.5 text-sm text-muted">{meta.join(" · ")}</p>}
                  </div>
                  {myId && (
                    <VoteButton
                      planId={planId}
                      optionId={option.id}
                      voted={voted}
                      count={voterIds.length}
                      disabledReason={voteBlocker(plan, option, today, !voted)}
                    />
                  )}
                </div>
                {option.description && <p className="mt-2 text-base">{option.description}</p>}
                <p className="mt-2 text-sm text-muted">
                  {voterIds.length === 0 ? "No votes yet" : voterIds.map(nameOf).join(", ")}
                  {!myId && voterIds.length > 0 && ` (${voterIds.length})`}
                </p>
                {fit && !fit.fits && (
                  <p className="mt-1 text-sm text-brand">
                    Over budget for {fit.over.length} {fit.over.length === 1 ? "person" : "people"}
                  </p>
                )}
                {canRemove && <RemoveOptionButton planId={planId} optionId={option.id} />}
              </li>
            );
          })}
        </ol>
      )}

      {canAddOption(plan, { isOrganiser }, tallies.length) && (
        <AddOptionForm planId={planId} currency={plan.currency} dates={dates} startOpen={tallies.length === 0} />
      )}
    </div>
  );
}
