"use client";

import { useState } from "react";

export function CopyLink({ url, label = "Copy link" }: { url: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="flex items-center gap-2 rounded-full border border-line bg-panel p-1.5 pl-4">
      <code className="min-w-0 flex-1 truncate text-[13px] text-muted">{url.replace(/^https?:\/\//, "")}</code>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded-full bg-text px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
      >
        {copied ? "Copied" : label}
      </button>
    </div>
  );
}
