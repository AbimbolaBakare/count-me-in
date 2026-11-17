"use client";

import { useState } from "react";

export function CopyLink({ url, label = "Copy link" }: { url: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
    }
  }

  return (
    <div className="flex items-center gap-2">
      <code className="min-w-0 flex-1 truncate rounded-lg bg-paper px-3 py-2 text-xs text-muted">{url}</code>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded-lg border border-line bg-card px-3 py-2 text-sm font-semibold"
      >
        {copied ? "Copied" : label}
      </button>
    </div>
  );
}
