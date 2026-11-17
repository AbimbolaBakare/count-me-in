"use client";

import { useActionState } from "react";
import { saveConstraintsAction, type FormState } from "@/lib/actions";
import { formatDateParts } from "@/lib/format";
import { Field, FormMessage, SubmitButton, inputClass } from "./ui";

export interface ConstraintsDefaults {
  availableDates: string[];
  budget: string;
  noGos: string;
  notes: string;
}

export function ConstraintsForm({
  linkToken,
  currency,
  dates,
  defaults,
}: {
  linkToken: string;
  currency: { code: string; symbol: string };
  dates: string[];
  defaults: ConstraintsDefaults;
}) {
  const [state, action] = useActionState<FormState, FormData>(saveConstraintsAction, {});
  const e = state.fieldErrors ?? {};
  const picked = new Set(defaults.availableDates);

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="linkToken" value={linkToken} />

      <fieldset>
        <legend className="text-sm font-semibold">1. Which days can you make?</legend>
        <p className="mt-0.5 text-sm text-muted">Tap every day that works.</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {dates.map((d) => {
            const { weekday, day, month } = formatDateParts(d);
            return (
              <label key={d} className="cursor-pointer">
                <input type="checkbox" name="dates" value={d} defaultChecked={picked.has(d)} className="peer sr-only" />
                <span className="flex h-16 flex-col items-center justify-center rounded-xl border border-line bg-card leading-tight peer-checked:border-ok peer-checked:bg-ok-soft peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
                  <span className="text-xs text-muted">{weekday}</span>
                  <span className="text-lg font-bold">{day}</span>
                  <span className="text-xs text-muted">{month}</span>
                </span>
              </label>
            );
          })}
        </div>
        {e.availableDates?.map((m) => (
          <p key={m} className="mt-1 text-sm text-brand" role="alert">{m}</p>
        ))}
      </fieldset>

      <Field label="2. What can you spend?" hint={`Per person, in ${currency.code}. Only the organiser sees the range.`} errors={e.budgetMinor}>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-muted">{currency.symbol}</span>
          <input
            name="budget"
            inputMode="decimal"
            placeholder="15,000"
            defaultValue={defaults.budget}
            className={inputClass}
            style={{ paddingLeft: `calc(24px + ${currency.symbol.length}ch)` }}
          />
        </div>
      </Field>

      <Field label="3. Any no-gos?" hint="Separate with commas. e.g. clubs, seafood, anywhere too far" errors={e.noGos}>
        <input name="noGos" defaultValue={defaults.noGos} className={inputClass} />
      </Field>

      <Field label="Anything else?" hint="Optional." errors={e.notes}>
        <textarea name="notes" rows={3} maxLength={500} defaultValue={defaults.notes} className={inputClass} />
      </Field>

      <FormMessage message={state.message} />
      <SubmitButton pendingText="Saving…">Save my answers</SubmitButton>
    </form>
  );
}
