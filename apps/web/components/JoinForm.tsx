"use client";

import { useActionState } from "react";
import { joinPlanAction } from "@/lib/actions/plans";
import type { FormState } from "@/lib/actions/form";
import { inputClass, StickyBar } from "./kit";
import { Field, FormMessage, SubmitButton } from "./ui";

export function JoinForm({ shareCode }: { shareCode: string }) {
  const [state, action] = useActionState<FormState, FormData>(joinPlanAction, {});
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="shareCode" value={shareCode} />
      <Field label="What do your friends call you?" errors={state.fieldErrors?.displayName}>
        <input
          name="displayName"
          defaultValue={state.values?.displayName}
          required
          maxLength={40}
          autoComplete="given-name"
          className={`${inputClass} font-hand text-[24px] text-pen`}
        />
      </Field>
      <FormMessage message={state.message} />
      <StickyBar>
        <SubmitButton pendingText="Joining…">Count me in</SubmitButton>
      </StickyBar>
    </form>
  );
}
