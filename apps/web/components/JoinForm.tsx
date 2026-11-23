"use client";

import { useActionState } from "react";
import { joinPlanAction } from "@/lib/actions/plans";
import type { FormState } from "@/lib/actions/form";
import { Field, FormMessage, SubmitButton, inputClass } from "./ui";

export function JoinForm({ shareCode }: { shareCode: string }) {
  const [state, action] = useActionState<FormState, FormData>(joinPlanAction, {});
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="shareCode" value={shareCode} />
      <Field label="Your name" hint="What your friends call you." errors={state.fieldErrors?.displayName}>
        <input
          name="displayName"
          required
          maxLength={40}
          autoComplete="given-name"
          autoFocus
          className={inputClass}
        />
      </Field>
      <FormMessage message={state.message} />
      <SubmitButton pendingText="Joining…">Count me in</SubmitButton>
    </form>
  );
}
