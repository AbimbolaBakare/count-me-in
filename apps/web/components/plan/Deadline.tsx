"use client";

import { useState } from "react";
import { setDeadlineAction } from "@/lib/actions/deadline";
import { button, inputClass } from "../kit";
import { useAction } from "../ui";

export function Deadline({
  planId,
  closesOn,
  label,
  closed,
  canChange,
  max,
  min,
}: {
  planId: string;
  closesOn: string | null;
  label: string | null;
  closed: boolean;
  canChange: boolean;
  max: string;
  min: string;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <DeadlineEditor planId={planId} closesOn={closesOn} min={min} max={max} onDone={() => setEditing(false)} />;
  }

  return (
    <p className="flex min-h-11 flex-wrap items-center gap-x-3 text-[13px]">
      <span className={closed ? "font-medium text-red" : "text-muted"}>
        {label ? (closed ? `Answers closed ${label}` : `Answers close ${label}`) : "Answers stay open until the plan is locked"}
      </span>
      {canChange && (
        <button type="button" onClick={() => setEditing(true)} className="h-11 text-pen underline underline-offset-4">
          Change
        </button>
      )}
    </p>
  );
}

function DeadlineEditor({
  planId,
  closesOn,
  min,
  max,
  onDone,
}: {
  planId: string;
  closesOn: string | null;
  min: string;
  max: string;
  onDone: () => void;
}) {
  const [value, setValue] = useState(closesOn ?? "");
  const [clearing, setClearing] = useState(false);
  const { pending, error, run } = useAction(onDone);
  const save = (date: string | null) => {
    setClearing(date === null);
    run(() => setDeadlineAction(planId, date));
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="min-w-40 flex-1">
        <span className="block text-[12px] text-muted">Answers close at the end of</span>
        <input type="date" value={value} min={min} max={max} onChange={(e) => setValue(e.target.value)} className={inputClass} />
      </label>
      <button type="button" disabled={pending} onClick={() => save(value || null)} className={`${button("primary", "sm")} disabled:opacity-60`}>
        {pending && !clearing ? "Saving…" : "Save"}
      </button>
      {closesOn && (
        <button type="button" disabled={pending} onClick={() => save(null)} className="h-11 text-[13px] text-muted underline underline-offset-4 hover:text-ink">
          {pending && clearing ? "Clearing…" : "No deadline"}
        </button>
      )}
      <button type="button" disabled={pending} onClick={onDone} className="h-11 text-[13px] text-muted hover:text-ink">
        Cancel
      </button>
      {error && (
        <p className="w-full text-[13px] font-medium text-red" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
