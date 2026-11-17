"use client";

import { useFormStatus } from "react-dom";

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
