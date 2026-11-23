import { formatMoney, type ConstraintSummary } from "@countmein/core";
import { Card, SectionTitle } from "@/components/kit";

export function BudgetSummary({ budget, currency }: { budget: NonNullable<ConstraintSummary["budget"]>; currency: string }) {
  return (
    <section>
      <SectionTitle title="Budget" hint="Only you can see this. Per person." />
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Card>
          <p className="text-sm font-semibold text-muted">Lowest</p>
          <p className="mt-1 font-display text-[26px] font-extrabold tracking-tight">{formatMoney(budget.lowestMinor, currency)}</p>
        </Card>
        <Card>
          <p className="text-sm font-semibold text-muted">Middle</p>
          <p className="mt-1 font-display text-[26px] font-extrabold tracking-tight">{formatMoney(budget.medianMinor, currency)}</p>
        </Card>
      </div>
      {budget.withoutBudget > 0 && <p className="mt-2 text-sm text-muted">{budget.withoutBudget} didn&apos;t give a budget.</p>}
    </section>
  );
}

export function NoGos({ noGos }: { noGos: ConstraintSummary["noGos"] }) {
  return (
    <section>
      <SectionTitle title="No-gos" />
      <ul className="mt-4 flex flex-wrap gap-2">
        {noGos.map((n) => (
          <li key={n.text} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[15px] font-medium">
            {n.text}
            {n.count > 1 && <span className="ml-1.5 text-muted">×{n.count}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
