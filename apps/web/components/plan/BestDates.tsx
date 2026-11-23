import { PLAN_PASSED_MESSAGE, type DateCandidate } from "@countmein/core";
import { formatDate } from "@/lib/format";

export function BestDates({
  best,
  windowOpen,
  responded,
  nameOf,
}: {
  best: DateCandidate[];
  windowOpen: boolean;
  responded: number;
  nameOf: (id: string) => string;
}) {
  return (
    <div>
      <h2 className="text-xl font-bold">Best dates so far</h2>
      {best.length === 0 ? (
        <p className="mt-2 text-base text-muted">
          {windowOpen ? "No dates yet. They'll show up as people answer." : PLAN_PASSED_MESSAGE}
        </p>
      ) : (
        <ol className="mt-3 space-y-2">
          {best.map((d) => (
            <li key={d.date} className="rounded-xl border border-line bg-card p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-lg font-bold">{formatDate(d.date)}</span>
                <span className={`text-sm font-semibold ${d.everyone ? "text-ok" : "text-muted"}`}>
                  {d.everyone ? "Everyone" : `${d.count} of ${responded}`}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">{d.available.map(nameOf).join(", ")}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
