"use client";

import { useActionState, useMemo, useState } from "react";
import { saveConstraintsAction } from "@/lib/actions/answers";
import type { FormState } from "@/lib/actions/form";
import { formatDayLabel, formatMonth, isoWeekday, weekdayLabels, weekOffset } from "@/lib/format";
import type { ViewerLocale } from "@/lib/locale";
import { checkTileClass, inputClass, SectionTitle, StickyBar, textareaClass } from "./kit";
import { Tally } from "./register/Tally";
import { Tick } from "./register/Tick";
import { Field, FieldErrors, FormMessage, MoneyInput, SubmitButton } from "./ui";

export interface ConstraintsDefaults {
  availableDates: string[];
  budget: string;
  noGos: string;
  notes: string;
}

function byMonth(dates: string[]) {
  const months = new Map<string, string[]>();
  for (const d of dates) {
    const key = d.slice(0, 7);
    const list = months.get(key);
    if (list) list.push(d);
    else months.set(key, [d]);
  }
  return [...months.values()];
}

export function ConstraintsForm({
  linkToken,
  currency,
  dates,
  defaults,
  viewer,
  tiers,
  register,
  answered,
  total,
  firstTime,
}: {
  linkToken: string;
  currency: string;
  dates: string[];
  defaults: ConstraintsDefaults;
  viewer: ViewerLocale;
  tiers: { label: string; amount: string }[];
  register: React.ReactNode;
  answered: number;
  total: number;
  firstTime: boolean;
}) {
  const [state, action] = useActionState<FormState, FormData>(saveConstraintsAction, {});
  const [picked, setPicked] = useState(() => new Set(defaults.availableDates.filter((d) => dates.includes(d))));
  const v = { ...defaults, ...state.values };
  const [budget, setBudget] = useState(v.budget);
  const e = state.fieldErrors ?? {};
  const { months, weekends, weekdays } = useMemo(
    () => ({
      months: byMonth(dates),
      weekends: dates.filter((d) => viewer.weekend.includes(isoWeekday(d))),
      weekdays: weekdayLabels(viewer.firstDay, viewer.locale),
    }),
    [dates, viewer],
  );

  const toggle = (d: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(d)) next.delete(d);
      else next.add(d);
      return next;
    });

  const quick = [
    { label: "Every day", pick: dates },
    { label: "Weekends", pick: weekends },
    { label: "Clear", pick: [] },
  ];

  return (
    <form action={action} className="space-y-10">
      <input type="hidden" name="linkToken" value={linkToken} />

      <fieldset>
        <legend className="w-full">
          <SectionTitle title="Tick the days you're free" />
        </legend>
        <div className="mt-3 flex flex-wrap gap-x-4">
          {quick.map((q) => (
            <button key={q.label} type="button" onClick={() => setPicked(new Set(q.pick))} className="h-11 text-[14px] text-pen underline decoration-2 underline-offset-4">
              {q.label}
            </button>
          ))}
        </div>

        <div className="mt-3 space-y-6">
          {months.map((month) => (
            <div key={month[0]}>
              <p className="mb-2 text-[13px] font-medium text-muted">{formatMonth(month[0]!, viewer.locale)}</p>
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {weekdays.map((w, i) => (
                  <span key={i} className="pb-1 text-[11px] text-faint" aria-hidden>
                    {w}
                  </span>
                ))}
                {Array.from({ length: weekOffset(month[0]!, viewer.firstDay) }, (_, i) => (
                  <span key={`pad-${i}`} aria-hidden />
                ))}
                {month.map((d) => {
                  const on = picked.has(d);
                  return (
                    <label key={d} className="cursor-pointer">
                      <input
                        type="checkbox"
                        name="dates"
                        value={d}
                        checked={on}
                        onChange={() => toggle(d)}
                        aria-label={formatDayLabel(d, viewer.locale)}
                        className="peer sr-only"
                      />
                      <span className={`relative flex aspect-square min-h-11 flex-col items-center justify-center text-[15px] font-medium ${checkTileClass}`}>
                        <span className={on ? "absolute top-0.5 left-1 text-[11px]" : ""}>{Number(d.slice(8))}</span>
                        {on && <Tick size={20} draw className="mt-2" />}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <FieldErrors errors={e.availableDates} />
      </fieldset>

      {register}

      <div>
        <Field label="What can you spend?" hint={`Per person, in ${currency}. Only the organiser sees it.`} errors={e.budgetMinor}>
          <MoneyInput name="budget" currency={currency} placeholder="15,000" value={budget} onChange={setBudget} />
        </Field>
        {tiers.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {tiers.map((t) => (
              <button
                key={t.label}
                type="button"
                aria-pressed={budget === t.amount}
                onClick={() => setBudget(t.amount)}
                className="min-h-14 border-2 border-ink px-2 py-1.5 text-[13px] leading-tight aria-pressed:bg-marker aria-pressed:text-on-marker"
              >
                {t.label}
                <span className="block text-[12px] text-muted">{t.amount}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <Field label="Any no-gos?" hint="Separate with commas, e.g. clubs, seafood, anywhere too far" errors={e.noGos}>
        <input name="noGos" defaultValue={v.noGos} className={inputClass} />
      </Field>

      <Field label="Anything else?" hint="Optional" errors={e.notes}>
        <textarea name="notes" rows={3} maxLength={500} defaultValue={v.notes} className={textareaClass} />
      </Field>

      <FormMessage message={state.message} />
      <StickyBar>
        <div className="flex items-center gap-4">
          <span className="flex shrink-0 flex-col text-pen">
            <Tally count={answered} height={20} label={`${answered} of ${total} answered`} />
            <span className="mt-0.5 text-[12px] whitespace-nowrap text-muted">
              {answered} of {total} answered
            </span>
            <span className="text-[12px] whitespace-nowrap text-pen">
              {picked.size} {picked.size === 1 ? "day" : "days"} ticked
            </span>
          </span>
          <div className="flex-1">
            <SubmitButton pendingText="Saving…">
              {firstTime ? "Count me in" : "Save my answers"}
            </SubmitButton>
          </div>
        </div>
      </StickyBar>
    </form>
  );
}
