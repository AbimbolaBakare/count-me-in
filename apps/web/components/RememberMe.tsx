"use client";

import { rememberMeAction } from "@/lib/actions/answers";
import { button, Sheet } from "./kit";
import { useAction } from "./ui";

export function RememberMe({ linkToken, name, current }: { linkToken: string; name: string; current?: string }) {
  const { pending, error, run } = useAction();

  return (
    <Sheet highlight>
      <p className="text-[15px] leading-[1.6]">
        {current ? (
          <>
            This phone is saved as <span className="font-hand text-[19px] text-pen">{current}</span> in this plan. This link belongs to{" "}
            <span className="font-hand text-[19px] text-pen">{name}</span>.
          </>
        ) : (
          <>
            This is <span className="font-hand text-[19px] text-pen">{name}</span>&apos;s private link. If that&apos;s you, remember it on this phone.
          </>
        )}
      </p>
      <button type="button" disabled={pending} onClick={() => run(() => rememberMeAction(linkToken, !!current))} className={`${button("primary", "md")} mt-4 w-full`}>
        {pending ? "Saving…" : current ? `Use this phone as ${name}` : `I'm ${name}, remember me`}
      </button>
      {error && <p className="mt-2 font-medium text-red">{error}</p>}
    </Sheet>
  );
}
