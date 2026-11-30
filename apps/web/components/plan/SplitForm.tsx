"use client";

import { useActionState, useState } from "react";
import { computeShares, formatMoney, parseMoney, paymentsReset, type ShareRow, type SplitMode } from "@countmein/core";
import type { FormState } from "@/lib/actions/form";
import { saveSplitAction } from "@/lib/actions/split";
import { button, RadioTiles, ReviewCard, selectClass } from "../kit";
import { MarginNote } from "../register/Marks";
import { Field, FormMessage, MoneyInput, SubmitButton } from "../ui";

const MODES = [
  { value: "total", label: "Split a total" },
  { value: "each", label: "Same amount each" },
] as const;

function preview(mode: SplitMode, amount: string, currency: string, ids: string[]) {
  try {
    const minor = parseMoney(amount, currency);
    return minor && minor > 0 ? computeShares(mode, minor, ids) : null;
  } catch {
    return null;
  }
}

function describe(shares: { amountMinor: number }[], currency: string): string {
  const counts = new Map<number, number>();
  for (const s of shares) counts.set(s.amountMinor, (counts.get(s.amountMinor) ?? 0) + 1);
  const groups = [...counts].sort((a, b) => b[0] - a[0]);
  if (groups.length === 1) return `${formatMoney(groups[0]![0], currency)} each × ${shares.length}`;
  return groups.map(([amount, n]) => `${formatMoney(amount, currency)} for ${n}`).join(", ");
}

function paymentNote(existing: ShareRow[], reset: number): string | null {
  if (existing.length === 0) return null;
  if (reset > 0) return `This resets ${reset} ${reset === 1 ? "payment" : "payments"}.`;
  return existing.some((s) => s.paidAt) ? "Payments already made are kept." : "Nobody has paid yet.";
}

export function SplitForm({
  planId,
  currency,
  people,
  defaultCollector,
  suggestedEach,
  existing,
}: {
  planId: string;
  currency: string;
  people: { id: string; name: string }[];
  defaultCollector: string;
  suggestedEach: string;
  existing: ShareRow[];
}) {
  const [state, action] = useActionState<FormState, FormData>(saveSplitAction, {});
  const v = state.values ?? {};
  const [mode, setMode] = useState<SplitMode>(v.mode === "total" || v.mode === "each" ? v.mode : suggestedEach ? "each" : "total");
  const [amount, setAmount] = useState(v.amount ?? (mode === "each" ? suggestedEach : ""));
  const [collector, setCollector] = useState(v.collectorId ?? defaultCollector);
  const [reviewing, setReviewing] = useState(false);

  const shares = preview(mode, amount, currency, people.map((p) => p.id));
  const note = shares ? paymentNote(existing, paymentsReset(existing, shares)) : null;

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="planId" value={planId} />
      <div hidden={reviewing} className="space-y-6">
        <fieldset>
          <legend className="font-head text-[17px] font-bold">How should it split?</legend>
          <RadioTiles name="mode" options={MODES} value={mode} onChange={setMode} />
        </fieldset>
        <Field
          label={mode === "total" ? "Total cost" : "Amount each"}
          hint={
            mode === "total"
              ? `In ${currency}, split evenly between all ${people.length}. Any remainder goes to the first few.`
              : `Per person, in ${currency}.`
          }
          errors={state.fieldErrors?.amountMinor}
        >
          <MoneyInput name="amount" currency={currency} value={amount} onChange={setAmount} />
        </Field>
        <Field label="Who collects the money?" errors={state.fieldErrors?.collectorId}>
          <select name="collectorId" value={collector} onChange={(e) => setCollector(e.target.value)} className={selectClass}>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </Field>
        <FormMessage message={state.message} />
        <button type="button" disabled={!shares} onClick={() => setReviewing(true)} className={`${button("primary")} w-full`}>
          Review
        </button>
      </div>

      {reviewing && shares && (
        <ReviewCard
          eyebrow="Check before you split"
          title={describe(shares, currency)}
          sub={`${formatMoney(shares.reduce((n, s) => n + s.amountMinor, 0), currency)} in all · ${people.find((p) => p.id === collector)?.name} collects`}
        >
          {note && <MarginNote className="mt-3">{note}</MarginNote>}
          <div className="mt-5 space-y-2">
            <FormMessage message={state.message} />
            <SubmitButton pendingText="Splitting…">Split it</SubmitButton>
            <button type="button" onClick={() => setReviewing(false)} className={`${button("secondary", "md")} w-full`}>
              Back
            </button>
          </div>
        </ReviewCard>
      )}
    </form>
  );
}
