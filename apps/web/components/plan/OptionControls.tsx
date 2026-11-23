"use client";

import { useOptimistic, useState, useTransition } from "react";
import { removeOptionAction, voteAction } from "@/lib/actions/options";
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
  const disabled = pending || disabledReason !== null;

  return (
    <div className="shrink-0 text-right">
      <button
        type="button"
        aria-pressed={optimistic}
        disabled={disabled}
        title={disabledReason ?? undefined}
        onClick={() =>
          startTransition(async () => {
            const next = !optimistic;
            setError(null);
            setOptimistic(next);
            const r = await voteAction(planId, optionId, next);
            if (!r.ok) setError(r.message);
          })
        }
        className={`h-11 min-w-20 rounded-xl px-3 text-base font-semibold disabled:opacity-50 ${
          optimistic ? "bg-ok text-white" : "border border-line bg-paper"
        }`}
      >
        {optimistic ? "Voted" : "Vote"}
        {shown > 0 && <span className="ml-1.5 opacity-80">{shown}</span>}
      </button>
      {error && (
        <p className="mt-1 max-w-40 text-xs text-brand" role="alert">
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
      <button type="button" onClick={() => setConfirming(true)} className="mt-3 text-sm text-muted underline underline-offset-4">
        Remove
      </button>
    );
  }
  return (
    <div className="mt-3 flex items-center gap-3 text-sm">
      <span>Remove it and its votes?</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => removeOptionAction(planId, optionId))}
        className="font-semibold text-brand disabled:opacity-60"
      >
        {pending ? "Removing…" : "Remove"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="text-muted">
        Keep
      </button>
      {error && <span className="text-brand">{error}</span>}
    </div>
  );
}
