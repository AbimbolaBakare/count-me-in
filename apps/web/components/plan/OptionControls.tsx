"use client";

import { useOptimistic, useState, useTransition } from "react";
import { removeOptionAction, voteAction } from "@/lib/actions/options";
import { Tick } from "../register/Tick";
import { useAction } from "../ui";

export function VoteButton({
  planId,
  optionId,
  voted,
  count,
  disabledReason,
}: {
  planId: string;
  optionId: string;
  voted: boolean;
  count: number;
  disabledReason: string | null;
}) {
  const [optimistic, setOptimistic] = useOptimistic(voted);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const shown = count + Number(optimistic) - Number(voted);

  return (
    <div className="shrink-0 text-right">
      <button
        type="button"
        aria-pressed={optimistic}
        disabled={pending || disabledReason !== null}
        title={disabledReason ?? undefined}
        onClick={() =>
          startTransition(async () => {
            const next = !optimistic;
            setError(null);
            setOptimistic(next);
            const r = await voteAction(planId, optionId, next);
            if (!r.ok) startTransition(() => setError(r.message));
          })
        }
        className={`flex h-11 min-w-24 items-center justify-center gap-1.5 px-3 font-head text-[15px] font-bold transition disabled:opacity-50 ${
          optimistic ? "bg-pen text-on-pen" : "border-2 border-ink hover:bg-ink/5"
        }`}
      >
        {optimistic && <Tick size={15} draw />}
        {optimistic ? "Voted" : "Vote"}
        {shown > 0 && <span className="font-mono text-[13px] font-medium opacity-80">{shown}</span>}
      </button>
      {error && (
        <p className="mt-1 max-w-40 text-[12px] font-medium text-red" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function RemoveOptionButton({ planId, optionId }: { planId: string; optionId: string }) {
  const [confirming, setConfirming] = useState(false);
  const { pending, error, run } = useAction();

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="mt-1 h-11 text-[13px] text-muted underline underline-offset-4 hover:text-red">
        Remove
      </button>
    );
  }
  return (
    <div className="mt-1 flex min-h-11 flex-wrap items-center gap-x-4 text-[13px]">
      <span>Remove it and its votes?</span>
      <button type="button" disabled={pending} onClick={() => run(() => removeOptionAction(planId, optionId))} className="h-11 font-bold text-red disabled:opacity-60">
        {pending ? "Removing…" : "Remove"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="h-11 text-muted">
        Keep
      </button>
      {error && <span className="font-medium text-red">{error}</span>}
    </div>
  );
}
