"use client";

import { useActionState } from "react";
import { addOptionAction } from "@/lib/actions/options";
import type { FormState } from "@/lib/actions/form";
import { formatDate } from "@/lib/format";
import { inputClass, textareaClass } from "../kit";
import { Field, FormMessage, MoneyInput, SubmitButton } from "../ui";

export function AddOptionForm({
  planId,
  currency,
  dates,
  startOpen,
  locale,
}: {
  planId: string;
  currency: string;
  dates: string[];
  startOpen: boolean;
  locale: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(addOptionAction, {});
  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};

  return (
    <details open={startOpen || !!state.message} className="group mt-3 rounded-[28px] border-2 border-dashed border-line p-5 open:border-solid open:bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-2 font-display text-[18px] font-bold [&::-webkit-details-marker]:hidden">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-on-accent transition-transform group-open:rotate-45" aria-hidden>+</span>
        Add an option
      </summary>
      <form action={action} className="mt-5 space-y-6">
        <input type="hidden" name="planId" value={planId} />
        <Field label="What is it?" hint="e.g. Dinner at a rooftop place, beach day" errors={e.title}>
          <input name="title" defaultValue={v.title} required maxLength={80} className={inputClass} />
        </Field>
        {dates.length > 0 && (
          <Field label="Date" hint="Optional." errors={e.date}>
            <select key={v.date ?? ""} name="date" defaultValue={v.date ?? ""} className={inputClass}>
              <option value="">Not decided</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {formatDate(d, locale)}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Where?" hint="Optional." errors={e.venue}>
          <input name="venue" defaultValue={v.venue} maxLength={80} className={inputClass} />
        </Field>
        <Field label="Cost per person" hint={`Optional, in ${currency}. Use 0 if it's free.`} errors={e.costPerPersonMinor}>
          <MoneyInput name="cost" currency={currency} defaultValue={v.cost} />
        </Field>
        <Field label="Details" hint="Optional." errors={e.description}>
          <textarea name="description" defaultValue={v.description} rows={2} maxLength={300} className={textareaClass} />
        </Field>
        <FormMessage message={state.message} />
        <SubmitButton pendingText="Adding…">Add to the vote</SubmitButton>
      </form>
    </details>
  );
}
