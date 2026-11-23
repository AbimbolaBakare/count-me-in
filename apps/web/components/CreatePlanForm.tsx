"use client";

import { useActionState, useSyncExternalStore } from "react";
import { PLAN_TYPES } from "@countmein/core";
import { createPlanAction } from "@/lib/actions/plans";
import type { FormState } from "@/lib/actions/form";
import { guessCurrency, type CurrencyOption } from "@/lib/currency";
import { PLAN_TYPE_LABEL } from "@/lib/format";
import { Field, FormMessage, SubmitButton, inputClass } from "./ui";

const noSubscribe = () => () => {};

export function CreatePlanForm({ today, currencies }: { today: string; currencies: CurrencyOption[] }) {
  const [state, action] = useActionState<FormState, FormData>(createPlanAction, {});
  const e = state.fieldErrors ?? {};
  const timeZone = useSyncExternalStore(noSubscribe, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "");
  const currency = useSyncExternalStore(noSubscribe, guessCurrency, () => "");

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="timeZone" value={timeZone} />
      <fieldset>
        <legend className="text-sm font-semibold">What kind of plan?</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {PLAN_TYPES.map((t, i) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="type" value={t} defaultChecked={i === 0} className="peer sr-only" />
              <span className="flex h-12 items-center justify-center rounded-xl border border-line bg-card text-base peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
                {PLAN_TYPE_LABEL[t]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Name the plan" errors={e.title}>
        <input name="title" required maxLength={80} placeholder="Tobi's 30th" className={inputClass} />
      </Field>

      <Field label="Where, roughly?" hint="Optional. Area or city." errors={e.area}>
        <input name="area" maxLength={80} placeholder="Neighbourhood or city" className={inputClass} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="From" errors={e.dateWindowStart}>
          <input type="date" name="dateWindowStart" required min={today} className={inputClass} />
        </Field>
        <Field label="To" errors={e.dateWindowEnd}>
          <input type="date" name="dateWindowEnd" required min={today} className={inputClass} />
        </Field>
      </div>

      <Field label="Currency" hint="Everyone's budget is in this." errors={e.currency}>
        <select key={currency} name="currency" defaultValue={currency || "USD"} className={inputClass}>
          {currencies.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Your name" hint="So friends know who's asking." errors={e.organiserName}>
        <input name="organiserName" required maxLength={40} autoComplete="given-name" className={inputClass} />
      </Field>

      <FormMessage message={state.message} />
      <SubmitButton pendingText="Creating…">Create plan</SubmitButton>
    </form>
  );
}
