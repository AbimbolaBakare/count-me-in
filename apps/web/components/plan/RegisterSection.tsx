import { PLAN_PASSED_MESSAGE, type AnswerState, type RegisterGrid } from "@countmein/core";
import { SectionTitle } from "@/components/kit";
import { Register } from "@/components/register/Register";
import { formatColumn } from "@/lib/format";

export function RegisterSection({
  grid,
  names,
  myId,
  answers,
  locale,
}: {
  grid: RegisterGrid;
  names: Map<string, string>;
  myId?: string;
  answers: AnswerState["kind"];
  locale: string;
}) {
  const withMonth = new Set(grid.dates.map((d) => d.slice(0, 7))).size > 1;
  const label = (d: string) => formatColumn(d, locale, withMonth);
  const responded = grid.rows.filter((r) => r.responded).length;
  const hint = answers === "passed" ? PLAN_PASSED_MESSAGE : grid.dates.length === 0 ? "Dates show up here as people answer." : undefined;

  return (
    <section>
      <SectionTitle title="The register so far" hint={hint} />
      <Register
        className="mt-3"
        columns={grid.dates.map(label)}
        highlight={grid.highlight ?? undefined}
        rows={grid.rows.map((r) => ({
          id: r.participantId,
          name: r.participantId === myId ? "You" : (names.get(r.participantId) ?? "Someone"),
          me: r.participantId === myId,
          note: r.responded ? undefined : answers === "closed" ? "no answer" : "waiting",
          cells: r.free.map((f) => (!r.responded ? "blank" : f ? "yes" : "no")),
        }))}
      />
      {grid.top && (
        <p className="mt-3 font-hand text-[20px] text-pen">
          {label(grid.top.date)} works for {grid.top.everyone ? "everyone" : `${grid.top.count} of ${responded}`} so far.
        </p>
      )}
    </section>
  );
}
