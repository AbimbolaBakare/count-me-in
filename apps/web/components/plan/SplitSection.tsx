import { canMarkPaid, formatAmount, formatMoney, type MinorUnits, type ShareRow, type SplitSummary } from "@countmein/core";
import { SectionTitle, Sheet, SheetTitle } from "@/components/kit";
import { TallyCount } from "@/components/register/Tally";
import { Tick } from "@/components/register/Tick";
import { PaidButton } from "./PaidButton";
import { SplitForm } from "./SplitForm";

export function SplitSection({
  planId,
  currency,
  people,
  names,
  shares,
  split,
  viewer,
  suggestedEachMinor,
}: {
  planId: string;
  currency: string;
  people: { id: string; displayName: string; isOrganiser: boolean }[];
  names: Map<string, string>;
  shares: ShareRow[];
  split: SplitSummary | null;
  viewer?: { participantId: string; isOrganiser: boolean };
  suggestedEachMinor: MinorUnits | null;
}) {
  const form = viewer?.isOrganiser ? (
    <SplitForm
      planId={planId}
      currency={currency}
      people={people.map((p) => ({ id: p.id, name: p.displayName }))}
      defaultCollector={split?.collectorId ?? people.find((p) => p.isOrganiser)?.id ?? people[0]!.id}
      suggestedEach={suggestedEachMinor ? formatAmount(suggestedEachMinor, currency) : ""}
      existing={shares}
    />
  ) : null;

  if (!split) {
    if (!form) return null;
    return (
      <Sheet highlight>
        <SheetTitle>Split the cost</SheetTitle>
        <p className="mt-1 mb-5 text-[14px] text-muted">Work out everyone&apos;s share and who to pay. The app doesn&apos;t move money.</p>
        {form}
      </Sheet>
    );
  }

  const tally = <TallyCount count={split.paidCount} total={split.count} noun="paid" />;
  if (!viewer) return <SectionTitle title="Who's paid" action={tally} />;

  const collector = split.viewerCollects ? "You're collecting." : `Pay ${names.get(split.collectorId ?? "") ?? "the organiser"}.`;
  return (
    <section>
      <SectionTitle
        title="Who's paid"
        hint={`${collector} ${formatMoney(split.collectedMinor, currency)} of ${formatMoney(split.totalMinor, currency)} in.`}
        action={tally}
      />
      <ul className="mt-1">
        {shares.map((s) => {
          const mine = s.participantId === viewer.participantId;
          return (
            <li key={s.participantId} className="flex min-h-14 items-center gap-3 border-b border-line py-2">
              <span className={`min-w-0 flex-1 truncate font-hand text-[19px] text-pen ${mine ? "font-bold" : ""}`}>
                {mine ? "You" : (names.get(s.participantId) ?? "Someone")}
              </span>
              <span className="text-[15px] font-medium">{formatMoney(s.amountMinor, currency)}</span>
              {s.paidAt && <Tick size={18} label="paid" className="text-pen" />}
              {canMarkPaid(viewer, s.participantId, split.collectorId) ? (
                <PaidButton planId={planId} participantId={s.participantId} paid={s.paidAt !== null} self={mine} />
              ) : (
                !s.paidAt && <span className="text-[12px] text-faint">not yet</span>
              )}
            </li>
          );
        })}
      </ul>
      {form && (
        <details key={shares.map((s) => `${s.participantId}:${s.amountMinor}`).join()} className="group mt-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-[14px] text-pen underline underline-offset-4">Redo the split</summary>
          <p className="mt-2 mb-4 text-[13px] text-muted">Payments are kept for anyone whose share doesn&apos;t change.</p>
          {form}
        </details>
      )}
    </section>
  );
}
