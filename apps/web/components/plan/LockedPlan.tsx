import { formatOptionCost, type LockedDetails } from "@countmein/core";
import { AvatarStack, button, Ticket } from "@/components/kit";
import { appUrl, formatWhen } from "@/lib/format";

export function LockedPlan({
  planId,
  planTitle,
  details,
  currency,
  names,
  locale,
}: {
  planId: string;
  planTitle: string;
  details: LockedDetails;
  currency: string;
  names: string[];
  locale: string;
}) {
  const when = formatWhen(details.date, details.time, locale);
  const cost = formatOptionCost(details.costMinor, currency);
  const message = [`${planTitle} is locked in.`, details.optionTitle, when, details.place, cost, appUrl(`/plan/${planId}`)]
    .filter(Boolean)
    .join("\n");

  return (
    <section className="space-y-4">
      <Ticket>
        <p className="text-[12px] font-bold tracking-[0.16em] text-on-card-muted">PLAN LOCKED</p>
        <h2 className="mt-2 font-display text-[34px] leading-[1.02] font-extrabold tracking-tight">{details.title}</h2>
        <p className="mt-2 text-[16px] font-semibold">{when}</p>
        {(details.place || cost) && <p className="mt-1 text-[15px] text-on-card-muted">{[details.place, cost].filter(Boolean).join(" · ")}</p>}
        <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-on-card/20 pt-4">
          <AvatarStack names={names} ring="border-card" />
          <span className="text-[15px] font-semibold">{names.length} in</span>
        </div>
      </Ticket>
      <div className="grid grid-cols-2 gap-2.5">
        <a href={`/api/plans/${planId}/calendar`} className={button("secondary", "md")}>
          Add to calendar
        </a>
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} className={button("whatsapp", "md")}>
          Share on WhatsApp
        </a>
      </div>
    </section>
  );
}
