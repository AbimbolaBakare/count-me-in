"use client";

import { useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { currencySymbol } from "@countmein/core";
import type { ActionResult } from "@/lib/actions/form";
import { inputClass, primaryButtonClass } from "./kit";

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
      <span className="block font-display text-[18px] font-bold tracking-tight">{label}</span>
      {hint && <span className="mt-0.5 block text-sm text-muted">{hint}</span>}
      <div className="mt-3">{children}</div>
      <FieldErrors errors={errors} />
    </label>
  );
}

export function FieldErrors({ errors }: { errors?: string[] }) {
  return [...new Set(errors)].map((e) => (
    <span key={e} className="mt-2 block text-sm font-medium text-danger" role="alert">
      {e}
    </span>
  ));
}

export function SubmitButton({ children, pendingText }: { children: React.ReactNode; pendingText: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={primaryButtonClass}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormMessage({ message, tone = "danger" }: { message?: string | null; tone?: "danger" | "ok" }) {
  if (!message) return null;
  return (
    <p
      className={`rounded-2xl px-4 py-3 text-sm font-medium ${tone === "ok" ? "bg-ok-soft text-ok" : "bg-danger-soft text-danger"}`}
      role={tone === "ok" ? "status" : "alert"}
    >
      {message}
    </p>
  );
}

export function MoneyInput({ name, currency, defaultValue, placeholder }: { name: string; currency: string; defaultValue?: string; placeholder?: string }) {
  const symbol = currencySymbol(currency);
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-semibold text-muted">{symbol}</span>
      <input
        name={name}
        inputMode="decimal"
        placeholder={placeholder}
        defaultValue={defaultValue}
        className={inputClass}
        style={{ paddingLeft: `calc(26px + ${symbol.length}ch)` }}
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
