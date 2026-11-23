import { formatMoney, type ConstraintSummary } from "@countmein/core";

export function BudgetSummary({ budget, currency }: { budget: NonNullable<ConstraintSummary["budget"]>; currency: string }) {
  return (
    <div>
      <h2 className="text-xl font-bold">Budget</h2>
      <p className="mt-2 text-base">
        Lowest {formatMoney(budget.lowestMinor, currency)} · middle {formatMoney(budget.medianMinor, currency)} per person
      </p>
      {budget.withoutBudget > 0 && (
        <p className="mt-1 text-sm text-muted">{budget.withoutBudget} didn&apos;t give a budget.</p>
      )}
    </div>
  );
}

export function NoGos({ noGos }: { noGos: ConstraintSummary["noGos"] }) {
  return (
    <div>
      <h2 className="text-xl font-bold">No-gos</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {noGos.map((n) => (
          <li key={n.text} className="rounded-full bg-brand-soft px-3 py-1 text-sm">
            {n.text}
            {n.count > 1 && <span className="ml-1 text-muted">×{n.count}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
