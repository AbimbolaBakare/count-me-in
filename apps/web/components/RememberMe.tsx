"use client";

import { rememberMeAction } from "@/lib/actions/answers";
import { button } from "./kit";
import { useAction } from "./ui";

export function RememberMe({ linkToken, name, current }: { linkToken: string; name: string; current?: string }) {
  const { pending, error, run } = useAction();

  return (
    <div className="rounded-[24px] border-2 border-accent bg-accent-soft p-5 text-[15px]">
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
        className={`${button("primary", "md")} mt-4 w-full`}
      >
        {pending ? "Saving…" : current ? `Use this phone as ${name}` : `I'm ${name}, remember me`}
      </button>
      {error && <p className="mt-2 font-medium text-danger">{error}</p>}
    </div>
  );
}
