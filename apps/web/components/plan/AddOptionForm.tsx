"use client";

import { useActionState } from "react";
import { addOptionAction } from "@/lib/actions/options";
import type { FormState } from "@/lib/actions/form";
import { formatDate } from "@/lib/format";
import { Field, FormMessage, MoneyInput, SubmitButton, inputClass } from "../ui";

export function AddOptionForm({
  planId,
  currency,
  dates,
  startOpen,
}: {
  planId: string;
  currency: string;
  dates: string[];
  startOpen: boolean;
}) {
  const [state, action] = useActionState<FormState, FormData>(addOptionAction, {});
  const e = state.fieldErrors ?? {};

  return (
    <details open={startOpen || !!state.message} className="mt-3 rounded-xl border border-line bg-card p-4">
      <summary className="cursor-pointer text-base font-semibold">Add an option</summary>
      <form action={action} className="mt-4 space-y-5">
        <input type="hidden" name="planId" value={planId} />
        <Field label="What is it?" hint="e.g. Dinner at a rooftop place, beach day" errors={e.title}>
          <input name="title" required maxLength={80} className={inputClass} />
        </Field>
        {dates.length > 0 && (
          <Field label="Date" hint="Optional." errors={e.date}>
            <select name="date" defaultValue="" className={inputClass}>
              <option value="">Not decided</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {formatDate(d)}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Where?" hint="Optional." errors={e.venue}>
          <input name="venue" maxLength={80} className={inputClass} />
        </Field>
        <Field label="Cost per person" hint={`Optional, in ${currency}. Use 0 if it's free.`} errors={e.costPerPersonMinor}>
          <MoneyInput name="cost" currency={currency} />
        </Field>
        <Field label="Details" hint="Optional." errors={e.description}>
          <textarea name="description" rows={2} maxLength={300} className={inputClass} />
        </Field>
        <FormMessage message={state.message} />
        <SubmitButton pendingText="Adding…">Add to the vote</SubmitButton>
      </form>
    </details>
  );
}
