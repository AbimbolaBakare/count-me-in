"use client";

import { useActionState, useMemo, useState } from "react";
import { saveConstraintsAction } from "@/lib/actions/answers";
import type { FormState } from "@/lib/actions/form";
import { formatDayLabel, formatMonth, isoWeekday, weekdayLabels, weekOffset } from "@/lib/format";
import type { ViewerLocale } from "@/lib/locale";
import { inputClass, textareaClass } from "./kit";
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
}: {
  linkToken: string;
  currency: string;
  dates: string[];
  defaults: ConstraintsDefaults;
  viewer: ViewerLocale;
}) {
  const [state, action] = useActionState<FormState, FormData>(saveConstraintsAction, {});
  const [picked, setPicked] = useState(() => new Set(defaults.availableDates.filter((d) => dates.includes(d))));
  const e = state.fieldErrors ?? {};
  const v = { ...defaults, ...state.values };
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
        <legend className="font-display text-[22px] font-extrabold tracking-tight">Which days can you make?</legend>
        <p className="mt-0.5 text-sm text-muted">Tap every day that works.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {quick.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => setPicked(new Set(q.pick))}
              className="rounded-full border border-line bg-panel px-3.5 py-1.5 text-sm font-semibold transition-colors hover:border-accent"
            >
              {q.label}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-6">
          {months.map((month) => (
            <div key={month[0]}>
              <p className="mb-2 text-sm font-bold">{formatMonth(month[0]!, viewer.locale)}</p>
              <div className="grid grid-cols-7 gap-1.5 text-center">
                {weekdays.map((w, i) => (
                  <span key={i} className="pb-1 text-[11px] font-semibold text-faint" aria-hidden>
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
                      <span className="flex aspect-square items-center justify-center rounded-xl border border-line bg-panel text-[16px] font-bold transition-colors peer-checked:border-2 peer-checked:border-focus peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
                        {Number(d.slice(8))}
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

      <Field label="What can you spend?" hint={`Per person, in ${currency}. Only the organiser sees it.`} errors={e.budgetMinor}>
        <MoneyInput name="budget" currency={currency} placeholder="15,000" defaultValue={v.budget} />
      </Field>

      <Field label="Any no-gos?" hint="Separate with commas, e.g. clubs, seafood, anywhere too far" errors={e.noGos}>
        <input name="noGos" defaultValue={v.noGos} className={inputClass} />
      </Field>

      <Field label="Anything else?" hint="Optional" errors={e.notes}>
        <textarea name="notes" rows={3} maxLength={500} defaultValue={v.notes} className={textareaClass} />
      </Field>

      <FormMessage message={state.message} />
      <div className="sticky bottom-4 z-10 space-y-2">
        <SubmitButton pendingText="Saving…">
          Save my answers{picked.size > 0 && <span className="ml-2 rounded-full bg-on-accent/10 px-2 py-0.5 text-sm">{picked.size} {picked.size === 1 ? "day" : "days"}</span>}
        </SubmitButton>
      </div>
    </form>
  );
}
