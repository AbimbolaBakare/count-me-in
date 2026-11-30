"use client";

import { markPaidAction } from "@/lib/actions/split";
import { button } from "../kit";
import { useAction } from "../ui";

export function PaidButton({ planId, participantId, paid, self }: { planId: string; participantId: string; paid: boolean; self: boolean }) {
  const { pending, error, run } = useAction();
  return (
    <span className="flex flex-col items-end">
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => markPaidAction(planId, participantId, !paid))}
        className={paid ? "h-11 text-[13px] text-muted underline underline-offset-4" : button("secondary", "sm")}
      >
        {pending ? "Saving…" : paid ? "Undo" : self ? "I've paid" : "Mark paid"}
      </button>
      {error && <span className="text-[12px] font-medium text-red">{error}</span>}
    </span>
  );
}
