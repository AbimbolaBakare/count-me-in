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
      <span className="block font-head text-[18px] font-bold tracking-tight">{label}</span>
      {hint && <span className="mt-0.5 block text-[13px] text-muted">{hint}</span>}
      <div className="mt-2">{children}</div>
      <FieldErrors errors={errors} />
    </label>
  );
}

export function FieldErrors({ errors }: { errors?: string[] }) {
  return [...new Set(errors)].map((e) => (
    <span key={e} className="mt-2 block text-[14px] font-medium text-red" role="alert">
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
      className={`border-l-4 py-1 pl-3 text-[15px] font-medium ${tone === "ok" ? "border-pen text-pen" : "border-red text-red"}`}
      role={tone === "ok" ? "status" : "alert"}
    >
      {message}
    </p>
  );
}

export function MoneyInput({
  name,
  currency,
  value,
  defaultValue,
  onChange,
  placeholder,
}: {
  name: string;
  currency: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}) {
  const symbol = currencySymbol(currency);
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-[17px] font-medium text-muted">{symbol}</span>
      <input
        name={name}
        inputMode="decimal"
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className={inputClass}
        style={{ paddingLeft: `calc(${symbol.length}ch + 10px)` }}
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
      startTransition(() => {
        setResult(r);
        if (r.ok) onSuccess?.();
      });
    });
  return { pending, result, error: result && !result.ok ? result.message : null, run };
}
