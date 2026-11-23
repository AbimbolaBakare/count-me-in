"use client";

import { rememberMeAction } from "@/lib/actions/answers";
import { useAction } from "./ui";

export function RememberMe({ linkToken, name, current }: { linkToken: string; name: string; current?: string }) {
  const { pending, error, run } = useAction();

  return (
    <div className="mt-4 rounded-xl border border-line bg-card p-4 text-sm">
      <p>
        {current ? (
          <>
            This phone is saved as <strong>{current}</strong> in this plan. This link belongs to <strong>{name}</strong>.
          </>
        ) : (
          <>
            This is <strong>{name}</strong>&apos;s private link. If that&apos;s you, remember it on this phone.
          </>
        )}
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => rememberMeAction(linkToken, !!current))}
        className="mt-3 h-11 w-full rounded-xl border border-line bg-paper text-base font-semibold disabled:opacity-60"
      >
        {pending ? "Saving…" : current ? `Use this phone as ${name}` : `I'm ${name}, remember me`}
      </button>
      {error && <p className="mt-2 text-brand">{error}</p>}
    </div>
  );
}
