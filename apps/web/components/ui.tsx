"use client";

import { useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { currencySymbol } from "@countmein/core";
import type { ActionResult } from "@/lib/actions/form";

export function Field({
  label,
  hint,
  errors,
  children,
}: {
  label: string;
  hint?: string;
  errors?: string[];
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {hint && <span className="mt-0.5 block text-sm text-muted">{hint}</span>}
      <div className="mt-2">{children}</div>
      {errors?.map((e) => (
        <span key={e} className="mt-1 block text-sm text-brand" role="alert">
          {e}
        </span>
      ))}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-card px-4 py-3 text-base outline-none focus:border-ink";

export function SubmitButton({ children, pendingText }: { children: React.ReactNode; pendingText: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex h-14 w-full items-center justify-center rounded-2xl bg-brand text-lg font-semibold text-brand-ink disabled:opacity-60"
    >
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-xl bg-brand-soft px-4 py-3 text-sm text-ink" role="alert">
      {message}
    </p>
  );
}

export function MoneyInput({ name, currency, defaultValue, placeholder }: { name: string; currency: string; defaultValue?: string; placeholder?: string }) {
  const symbol = currencySymbol(currency);
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-muted">{symbol}</span>
      <input
        name={name}
        inputMode="decimal"
        placeholder={placeholder}
        defaultValue={defaultValue}
        className={inputClass}
        style={{ paddingLeft: `calc(24px + ${symbol.length}ch)` }}
      />
    </div>
  );
}

export function useAction(onSuccess?: () => void) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const run = (action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const r = await action();
      setResult(r);
      if (r.ok) onSuccess?.();
    });
  return { pending, result, error: result && !result.ok ? result.message : null, run };
}
