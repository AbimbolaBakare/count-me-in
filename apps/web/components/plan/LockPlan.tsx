"use client";

import { useState } from "react";
import { lockPlanAction } from "@/lib/actions/lock";
import { formatDayLabel, formatWhen } from "@/lib/format";
import { button, Card, choiceTileClass, inputClass } from "../kit";
import { FormMessage, useAction } from "../ui";

interface LockChoice {
  id: string;
  title: string;
  date: string | null;
  detail: string;
  votes: number;
}

export function LockPlan({
  planId,
  planTitle,
  choices,
  dates,
  suggestedDate,
  locale,
}: {
  planId: string;
  planTitle: string;
  choices: LockChoice[];
  dates: string[];
  suggestedDate: string | null;
  locale: string;
}) {
  const [step, setStep] = useState<"closed" | "pick" | "review">("closed");
  const [optionId, setOptionId] = useState<string | null>(choices[0]?.id ?? null);
  const [pickedDate, setPickedDate] = useState(suggestedDate ?? dates[0] ?? "");
  const [time, setTime] = useState("");
  const { pending, error, run } = useAction();

  const choice = choices.find((c) => c.id === optionId) ?? null;
  const date = choice?.date ?? pickedDate;

  if (step === "closed") {
    return (
      <div className="rounded-[28px] border-2 border-dashed border-line p-5 sm:p-6">
        <p className="font-display text-[22px] font-extrabold tracking-tight">Ready to decide?</p>
        <p className="mt-1 text-[15px] text-muted">Pick the winner and lock it in. Everyone sees the final plan.</p>
        <button type="button" onClick={() => setStep("pick")} className={`${button("secondary", "md")} mt-4 w-full`}>
          Lock the plan
        </button>
      </div>
    );
  }

  if (step === "review") {
    return (
      <Card highlight>
        <p className="text-[12px] font-bold tracking-[0.14em] text-muted uppercase">Check before you lock</p>
        <p className="mt-2 font-display text-[28px] leading-tight font-extrabold tracking-tight">{choice?.title ?? planTitle}</p>
        <p className="mt-1 text-[16px] font-semibold">{formatWhen(date, time || null, locale)}</p>
        {choice?.detail && <p className="mt-1 text-[15px] text-muted">{choice.detail}</p>}
        <ul className="mt-4 space-y-1.5 text-[15px]">
          <li>• Everyone sees this as the final plan.</li>
          <li>• Answers and votes close.</li>
          <li>• You can&apos;t unlock it afterwards.</li>
        </ul>
        <div className="mt-5 space-y-2">
          <FormMessage message={error} />
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => lockPlanAction(planId, { optionId, date, time: time || null }))}
            className={`${button("primary")} w-full`}
          >
            {pending ? "Locking…" : "Lock it"}
          </button>
          <button type="button" disabled={pending} onClick={() => setStep("pick")} className={`${button("secondary", "md")} w-full`}>
            Back
          </button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <p className="font-display text-[22px] font-extrabold tracking-tight">Lock the plan</p>

      <fieldset className="mt-5">
        <legend className="font-display text-[18px] font-bold">What&apos;s the plan?</legend>
        <div className="mt-3 space-y-2">
          {[...choices, null].map((c) => {
            const id = c?.id ?? null;
            return (
              <label key={id ?? "none"} className="block cursor-pointer">
                <input type="radio" name="lock-option" checked={optionId === id} onChange={() => setOptionId(id)} className="peer sr-only" />
                <span className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${choiceTileClass}`}>
                  <span className="min-w-0">
                    <span className="block font-semibold">{c ? c.title : "Just a date, no option"}</span>
                    {c?.detail && <span className="block truncate text-[13px] text-muted">{c.detail}</span>}
                  </span>
                  {c && <span className="shrink-0 text-[13px] font-semibold text-muted">{c.votes} {c.votes === 1 ? "vote" : "votes"}</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 grid grid-cols-[1.4fr_1fr] gap-3">
        <label>
          <span className="mb-1.5 block text-sm font-semibold text-muted">Date</span>
          {choice?.date ? (
            <span className={`${inputClass} flex items-center font-semibold`}>{formatDayLabel(choice.date, locale)}</span>
          ) : (
            <select value={pickedDate} onChange={(e) => setPickedDate(e.target.value)} className={inputClass}>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {formatDayLabel(d, locale)}
                  {d === suggestedDate ? " (best)" : ""}
                </option>
              ))}
            </select>
          )}
        </label>
        <label>
          <span className="mb-1.5 block text-sm font-semibold text-muted">Time (optional)</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
        </label>
      </div>

      <div className="mt-6 space-y-2">
        <button type="button" disabled={!date} onClick={() => setStep("review")} className={`${button("primary")} w-full`}>
          Review
        </button>
        <button type="button" onClick={() => setStep("closed")} className={`${button("secondary", "md")} w-full`}>
          Not yet
        </button>
      </div>
    </Card>
  );
}
