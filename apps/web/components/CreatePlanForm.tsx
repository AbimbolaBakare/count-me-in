"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { PLAN_TYPES, presetWindow, todayIn, type DatePreset } from "@countmein/core";
import { createPlanAction } from "@/lib/actions/plans";
import type { FormState } from "@/lib/actions/form";
import { guessCurrency, type CurrencyOption } from "@/lib/currency";
import { PLAN_TYPE_BLURB, PLAN_TYPE_LABEL } from "@/lib/format";
import { inputClass, RadioTiles, selectClass, StickyBar } from "./kit";
import { Box } from "./register/Box";
import { MarginNote } from "./register/Marks";
import { Field, FieldErrors, FormMessage, SubmitButton } from "./ui";

const noSubscribe = () => () => {};

const PRESETS = [
  { value: "this-weekend", label: "This weekend" },
  { value: "next-weekend", label: "Next weekend" },
  { value: "two-weeks", label: "Next 2 weeks" },
  { value: "pick", label: "Pick dates" },
] as const;

const DEADLINE_CHOICES = [
  { value: "lock", label: "When I lock it" },
  { value: "pick", label: "Pick a day" },
] as const;
type Preset = DatePreset | "pick";

const browserToday = () => todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone);

export function CreatePlanForm({ earliest, currencies }: { earliest: string; currencies: CurrencyOption[] }) {
  const [state, action] = useActionState<FormState, FormData>(createPlanAction, {});
  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const timeZone = useSyncExternalStore(noSubscribe, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "");
  const currency = useSyncExternalStore(noSubscribe, guessCurrency, () => "");
  const today = useSyncExternalStore(noSubscribe, browserToday, () => "");
  const [preset, setPreset] = useState<Preset>(v.dateWindowStart ? "pick" : "next-weekend");
  const [deadline, setDeadline] = useState(!!v.answersCloseOn);
  const range = preset === "pick" || !today ? null : presetWindow(preset, today);

  return (
    <form action={action} className="space-y-9">
      <input type="hidden" name="timeZone" value={timeZone} />
      {range && (
        <>
          <input type="hidden" name="dateWindowStart" value={range.start} />
          <input type="hidden" name="dateWindowEnd" value={range.end} />
        </>
      )}

      <fieldset>
        <legend className="font-head text-[18px] font-bold">What kind?</legend>
        <div className="mt-2">
          {PLAN_TYPES.map((t, i) => (
            <label key={t} className="flex min-h-14 cursor-pointer items-center gap-4 border-b border-line py-2.5">
              <input type="radio" name="type" value={t} defaultChecked={v.type ? v.type === t : i === 0} className="peer sr-only" />
              <Box />
              <span>
                <span className="block text-[16px] font-medium">{PLAN_TYPE_LABEL[t]}</span>
                <span className="block text-[13px] text-muted">{PLAN_TYPE_BLURB[t]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Call it" errors={e.title}>
        <input
          name="title"
          defaultValue={v.title}
          required
          maxLength={80}
          placeholder="Beach day"
          className={`${inputClass} font-hand text-[24px] text-pen placeholder:text-faint`}
        />
      </Field>

      <fieldset>
        <legend className="font-head text-[18px] font-bold">Which days could work?</legend>
        <RadioTiles name="preset" options={PRESETS} value={preset} onChange={setPreset} />
        {preset === "pick" && (
          <div className="mt-5 grid grid-cols-2 gap-4">
            <label>
              <span className="block text-[13px] text-muted">From</span>
              <input type="date" name="dateWindowStart" defaultValue={v.dateWindowStart} required min={earliest} className={inputClass} />
            </label>
            <label>
              <span className="block text-[13px] text-muted">To</span>
              <input type="date" name="dateWindowEnd" defaultValue={v.dateWindowEnd} required min={earliest} className={inputClass} />
            </label>
          </div>
        )}
        <FieldErrors errors={[...(e.dateWindowStart ?? []), ...(e.dateWindowEnd ?? [])]} />
      </fieldset>

      <fieldset>
        <legend className="font-head text-[18px] font-bold">When do answers close?</legend>
        <RadioTiles
          name="deadline"
          options={DEADLINE_CHOICES}
          value={deadline ? "pick" : "lock"}
          onChange={(v) => setDeadline(v === "pick")}
        />
        {deadline && (
          <label className="mt-5 block">
            <span className="block text-[13px] text-muted">Answers close at the end of</span>
            <input type="date" name="answersCloseOn" defaultValue={v.answersCloseOn} required min={earliest} max={range?.end} className={inputClass} />
          </label>
        )}
        <FieldErrors errors={e.answersCloseOn} />
        <MarginNote className="mt-5">You can change it later.</MarginNote>
      </fieldset>

      <div className="grid gap-9 sm:grid-cols-2 sm:gap-5">
        <Field label="Where, roughly?" hint="Optional" errors={e.area}>
          <input name="area" defaultValue={v.area} maxLength={80} placeholder="Area or city" className={inputClass} />
        </Field>
        <Field label="Currency" hint="For budgets and costs" errors={e.currency}>
          <select key={v.currency ?? currency} name="currency" defaultValue={v.currency || currency || "USD"} className={selectClass}>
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
      <StickyBar>
        <SubmitButton pendingText="Making the link…">Get the link</SubmitButton>
      </StickyBar>
    </form>
  );
}
