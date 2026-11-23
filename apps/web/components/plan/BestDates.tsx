import { PLAN_PASSED_MESSAGE, type DateCandidate } from "@countmein/core";
import { Badge, Card, ProgressBar, SectionTitle } from "@/components/kit";
import { formatDateParts } from "@/lib/format";

export function BestDates({
  best,
  windowOpen,
  responded,
  nameOf,
  locale,
}: {
  best: DateCandidate[];
  windowOpen: boolean;
  responded: number;
  nameOf: (id: string) => string;
  locale: string;
}) {
  return (
    <section>
      <SectionTitle title="Best dates so far" hint={responded > 0 ? `From ${responded} ${responded === 1 ? "answer" : "answers"}` : undefined} />
      {best.length === 0 ? (
        <Card className="mt-4">
          <p className="text-base text-muted">{windowOpen ? "Dates show up here as people answer." : PLAN_PASSED_MESSAGE}</p>
        </Card>
      ) : (
        <ol className="mt-4 space-y-2.5">
          {best.map((d, i) => {
            const { weekday, day, month } = formatDateParts(d.date, locale);
            return (
              <li key={d.date} className={`flex gap-4 rounded-[24px] border p-3.5 ${i === 0 ? "border-accent bg-accent-soft" : "border-line bg-surface"}`}>
                <span className="flex w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-panel py-2 leading-none">
                  <span className="text-[12px] font-semibold text-muted">{weekday}</span>
                  <span className="mt-1 font-display text-[26px] font-extrabold">{day}</span>
                  <span className="mt-0.5 text-[12px] font-semibold text-muted">{month}</span>
                </span>
                <div className="min-w-0 flex-1 self-center">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[15px] font-bold ${d.everyone ? "text-ok" : ""}`}>
                      {d.everyone ? "Everyone's free" : `${d.count} of ${responded} free`}
                    </span>
                    {i === 0 && <Badge>Top pick</Badge>}
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={d.count} total={responded} />
                  </div>
                  <p className="mt-2 truncate text-[13px] text-muted">{d.available.map(nameOf).join(", ")}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
