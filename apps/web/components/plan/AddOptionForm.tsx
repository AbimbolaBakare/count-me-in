"use client";

import { useActionState } from "react";
import { addOptionAction } from "@/lib/actions/options";
import type { FormState } from "@/lib/actions/form";
import { formatDate } from "@/lib/format";
import { inputClass, selectClass, textareaClass } from "../kit";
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
    <details open={startOpen || !!state.message} className="group mt-4 border-2 border-dashed border-ink p-4 open:border-solid open:bg-card">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-head text-[17px] font-bold text-pen">
        <span className="text-[22px] leading-none transition-transform group-open:rotate-45" aria-hidden>
          +
        </span>
        Add an option
      </summary>
      <form action={action} className="mt-4 space-y-7">
        <input type="hidden" name="planId" value={planId} />
        <Field label="What is it?" hint="e.g. Dinner somewhere with a view, beach day" errors={e.title}>
          <input name="title" defaultValue={v.title} required maxLength={80} className={inputClass} />
        </Field>
        {dates.length > 0 && (
          <Field label="Date" hint="Optional" errors={e.date}>
            <select key={v.date ?? ""} name="date" defaultValue={v.date ?? ""} className={selectClass}>
              <option value="">Not decided</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {formatDate(d, locale)}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Where?" hint="Optional" errors={e.venue}>
          <input name="venue" defaultValue={v.venue} maxLength={80} className={inputClass} />
        </Field>
        <Field label="Cost per person" hint={`Optional, in ${currency}. Use 0 if it's free.`} errors={e.costPerPersonMinor}>
          <MoneyInput name="cost" currency={currency} defaultValue={v.cost} />
        </Field>
        <Field label="Details" hint="Optional" errors={e.description}>
          <textarea name="description" defaultValue={v.description} rows={2} maxLength={300} className={textareaClass} />
        </Field>
        <FormMessage message={state.message} />
        <SubmitButton pendingText="Adding…">Add to the vote</SubmitButton>
      </form>
    </details>
  );
}
