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
        className={`flex h-11 min-w-24 items-center justify-center gap-1.5 rounded-full px-4 text-[15px] font-semibold transition-colors disabled:opacity-50 ${
          optimistic ? "bg-text text-bg" : "border-2 border-line bg-panel hover:border-accent"
        }`}
      >
        {optimistic && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
        {optimistic ? "Voted" : "Vote"}
        {shown > 0 && <span className="opacity-70">{shown}</span>}
      </button>
      {error && (
        <p className="mt-1 max-w-40 text-xs font-medium text-danger" role="alert">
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
      <button type="button" onClick={() => setConfirming(true)} className="mt-3 text-sm font-medium text-muted underline underline-offset-4 hover:text-text">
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
        className="font-semibold text-danger disabled:opacity-60"
      >
        {pending ? "Removing…" : "Remove"}
      </button>
      <button type="button" onClick={() => setConfirming(false)} className="font-medium text-muted">
        Keep
      </button>
      {error && <span className="font-medium text-danger">{error}</span>}
    </div>
  );
}
