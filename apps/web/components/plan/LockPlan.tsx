"use client";

import { useState } from "react";
import { lockPlanAction } from "@/lib/actions/lock";
import { formatDayLabel, formatWhen } from "@/lib/format";
import { button, inputClass, selectClass, Sheet, SheetTitle } from "../kit";
import { Box } from "../register/Box";
import { MarginNote } from "../register/Marks";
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
      <div className="border-2 border-dashed border-ink p-5">
        <SheetTitle>Ready to decide?</SheetTitle>
        <p className="mt-1 text-[14px] text-muted">Pick the winner and lock it in. Everyone sees the final plan.</p>
        <button type="button" onClick={() => setStep("pick")} className={`${button("secondary", "md")} mt-4 w-full`}>
          Lock the plan
        </button>
      </div>
    );
  }

  if (step === "review") {
    return (
      <Sheet highlight>
        <p className="text-[12px] font-medium tracking-[0.12em] text-muted uppercase">Check before you lock</p>
        <p className="mt-2 font-head text-[26px] leading-tight font-extrabold">{choice?.title ?? planTitle}</p>
        <p className="mt-1 text-[16px] font-medium">{formatWhen(date, time || null, locale)}</p>
        {choice?.detail && <p className="mt-1 text-[15px] text-muted">{choice.detail}</p>}
        <ul className="mt-4 space-y-1 text-[14px]">
          <li>— Everyone sees this as the final plan.</li>
          <li>— Answers and votes close.</li>
        </ul>
        <MarginNote className="mt-3">You can&apos;t unlock it afterwards.</MarginNote>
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
      </Sheet>
    );
  }

  return (
    <Sheet>
      <SheetTitle>Lock the plan</SheetTitle>

      <fieldset className="mt-5">
        <legend className="font-head text-[17px] font-bold">What&apos;s the plan?</legend>
        <div className="mt-2">
          {[...choices, null].map((c) => {
            const id = c?.id ?? null;
            return (
              <label key={id ?? "none"} className="flex min-h-14 cursor-pointer items-center gap-3 border-b border-line py-2">
                <input type="radio" name="lock-option" checked={optionId === id} onChange={() => setOptionId(id)} className="peer sr-only" />
                <Box />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{c ? c.title : "Just a date, no option"}</span>
                  {c?.detail && <span className="block truncate text-[12px] text-muted">{c.detail}</span>}
                </span>
                {c && <span className="shrink-0 text-[12px] text-muted">{c.votes} {c.votes === 1 ? "vote" : "votes"}</span>}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 grid grid-cols-[1.4fr_1fr] gap-3">
        <label>
          <span className="block text-[13px] text-muted">Date</span>
          {choice?.date ? (
            <span className={`${inputClass} flex items-center font-medium`}>{formatDayLabel(choice.date, locale)}</span>
          ) : (
            <select value={pickedDate} onChange={(e) => setPickedDate(e.target.value)} className={selectClass}>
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
          <span className="block text-[13px] text-muted">Time (optional)</span>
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
    </Sheet>
  );
}
