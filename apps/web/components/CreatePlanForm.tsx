"use client";

import { useActionState, useSyncExternalStore } from "react";
import { PLAN_TYPES, type PlanType } from "@countmein/core";
import { createPlanAction } from "@/lib/actions/plans";
import type { FormState } from "@/lib/actions/form";
import { guessCurrency, type CurrencyOption } from "@/lib/currency";
import { PLAN_TYPE_BLURB, PLAN_TYPE_LABEL } from "@/lib/format";
import { inputClass } from "./kit";
import { Field, FieldErrors, FormMessage, SubmitButton } from "./ui";

const noSubscribe = () => () => {};

const ICONS: Record<PlanType, React.ReactNode> = {
  hangout: <path d="M7 4v4M17 4v4M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" />,
  birthday: <path d="M4 20h16M5 20v-7h14v7M8 13V9M12 13V9M16 13V9M8 6.5a1 1 0 1 0 0-.01M12 6.5a1 1 0 1 0 0-.01M16 6.5a1 1 0 1 0 0-.01" />,
  trip: <path d="M3 14l18-7-4 13-5-5-4 3v-5l9-6" />,
};

export function CreatePlanForm({ today, currencies }: { today: string; currencies: CurrencyOption[] }) {
  const [state, action] = useActionState<FormState, FormData>(createPlanAction, {});
  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const timeZone = useSyncExternalStore(noSubscribe, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "");
  const currency = useSyncExternalStore(noSubscribe, guessCurrency, () => "");

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="timeZone" value={timeZone} />

      <fieldset>
        <legend className="font-display text-[18px] font-bold tracking-tight">Kind of plan</legend>
        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {PLAN_TYPES.map((t, i) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="type" value={t} defaultChecked={v.type ? v.type === t : i === 0} className="peer sr-only" />
              <span className="flex h-full flex-col gap-3 rounded-3xl border-2 border-line bg-panel p-3.5 transition-colors peer-checked:border-focus peer-checked:bg-accent-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {ICONS[t]}
                </svg>
                <span>
                  <span className="block font-display text-[17px] font-bold">{PLAN_TYPE_LABEL[t]}</span>
                  <span className="mt-0.5 block text-[13px] leading-tight text-muted">{PLAN_TYPE_BLURB[t]}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Name it" errors={e.title}>
        <input name="title" defaultValue={v.title} required maxLength={80} placeholder="e.g. Tobi's 30th" className={`${inputClass} text-[18px] font-semibold`} />
      </Field>

      <fieldset>
        <legend className="font-display text-[18px] font-bold tracking-tight">When could it happen?</legend>
        <p className="mt-0.5 text-sm text-muted">The earliest and latest day. Up to two months.</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label>
            <span className="mb-1.5 block text-sm font-semibold text-muted">From</span>
            <input type="date" name="dateWindowStart" defaultValue={v.dateWindowStart} required min={today} aria-label="From" className={inputClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-semibold text-muted">To</span>
            <input type="date" name="dateWindowEnd" defaultValue={v.dateWindowEnd} required min={today} aria-label="To" className={inputClass} />
          </label>
        </div>
        <FieldErrors errors={[...(e.dateWindowStart ?? []), ...(e.dateWindowEnd ?? [])]} />
      </fieldset>

      <div className="grid gap-8 sm:grid-cols-2 sm:gap-3">
        <Field label="Where, roughly?" hint="Optional" errors={e.area}>
          <input name="area" defaultValue={v.area} maxLength={80} placeholder="Area or city" className={inputClass} />
        </Field>
        <Field label="Currency" hint="For budgets and costs" errors={e.currency}>
          <select key={v.currency ?? currency} name="currency" defaultValue={v.currency || currency || "USD"} className={inputClass}>
            {currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Your name" hint="So friends know who's asking" errors={e.organiserName}>
        <input name="organiserName" defaultValue={v.organiserName} required maxLength={40} autoComplete="given-name" className={inputClass} />
      </Field>

      <FormMessage message={state.message} />
      <div className="sticky bottom-4 z-10">
        <SubmitButton pendingText="Creating…">Create plan and get the link</SubmitButton>
      </div>
    </form>
  );
}
