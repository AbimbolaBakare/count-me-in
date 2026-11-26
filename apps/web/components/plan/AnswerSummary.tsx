import { formatMoney, type ConstraintSummary } from "@countmein/core";
import { SectionTitle } from "@/components/kit";
import { Strike } from "@/components/register/Marks";

export function BudgetSummary({ budget, currency }: { budget: NonNullable<ConstraintSummary["budget"]>; currency: string }) {
  return (
    <section>
      <SectionTitle title="Budget" hint="Only you can see this. Per person." />
      <dl className="mt-1">
        {[
          ["Lowest", formatMoney(budget.lowestMinor, currency)],
          ["Middle", formatMoney(budget.medianMinor, currency)],
        ].map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between border-b border-line py-3">
            <dt className="text-[13px] text-muted">{k}</dt>
            <dd className="text-[17px] font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      {budget.withoutBudget > 0 && <p className="mt-2 text-[13px] text-muted">{budget.withoutBudget} didn&apos;t give a budget.</p>}
    </section>
  );
}

export function NoGos({ noGos }: { noGos: ConstraintSummary["noGos"] }) {
  return (
    <section>
      <SectionTitle title="No-gos" />
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {noGos.map((n) => (
          <li key={n.text} className="font-hand text-[19px] text-red">
            <Strike>{n.text}</Strike>
            {n.count > 1 && <span className="ml-1 font-mono text-[12px] text-muted">×{n.count}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
