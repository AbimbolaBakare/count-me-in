import { formatMoney, formatOptionCost, todayIn, type LockedDetails, type MinorUnits } from "@countmein/core";
import { button, NameList } from "@/components/kit";
import { Stamp } from "@/components/register/Stamp";
import { appUrl, formatColumn, formatDate, formatWhen } from "@/lib/format";

export function LockedPlan({
  planId,
  planTitle,
  details,
  currency,
  names,
  lockedBy,
  lockedAt,
  timeZone,
  locale,
  share,
}: {
  planId: string;
  planTitle: string;
  details: LockedDetails;
  currency: string;
  names: string[];
  lockedBy: string | null;
  lockedAt: Date | null;
  timeZone: string;
  locale: string;
  share?: { amountMinor: MinorUnits; paid: boolean; collector: string | null } | null;
}) {
  const when = formatWhen(details.date, details.time, locale);
  const cost = formatOptionCost(details.costMinor, currency);
  const message = [`${planTitle} is locked in.`, details.optionTitle, when, details.place, cost, appUrl(`/plan/${planId}`)]
    .filter(Boolean)
    .join("\n");
  const rows: [string, React.ReactNode][] = [
    ["When", when],
    ...(details.optionTitle ? [["What", details.optionTitle] as [string, React.ReactNode]] : []),
    ...(details.place ? [["Where", details.place] as [string, React.ReactNode]] : []),
    ["Who", <NameList key="who" names={names} />],
    ...(cost ? [["Cost", cost] as [string, React.ReactNode]] : []),
    ...(share ? [["Your share", shareText(share, currency)] as [string, React.ReactNode]] : []),
  ];

  return (
    <section>
      {(lockedBy || lockedAt) && (
        <p className="text-[13px] text-muted">
          Locked{lockedBy ? ` by ${lockedBy}` : ""}
          {lockedAt ? ` · ${formatDate(todayIn(timeZone, lockedAt), locale)}` : ""}
        </p>
      )}
      <div className="my-8 flex justify-center">
        <Stamp top="Plan locked" big={formatColumn(details.date, locale)} small={`${names.length} in`} size={168} />
      </div>
      <dl className="border-t-2 border-ink">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[96px_1fr] items-baseline gap-4 border-b border-line py-3">
            <dt className="text-[13px] text-muted">{k}</dt>
            <dd className="text-[16px] font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 space-y-3">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} className={`${button("primary")} w-full`}>
          Share to the group
        </a>
        <a href={`/api/plans/${planId}/calendar`} className={`${button("secondary")} w-full`}>
          Add to calendar
        </a>
      </div>
    </section>
  );
}

function shareText(share: { amountMinor: MinorUnits; paid: boolean; collector: string | null }, currency: string): string {
  const amount = formatMoney(share.amountMinor, currency);
  if (share.paid) return `${amount} · paid ✓`;
  return share.collector ? `${amount} · pay ${share.collector}` : `${amount} · you're collecting`;
}
