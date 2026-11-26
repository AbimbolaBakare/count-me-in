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
    <div className="flex items-stretch border-2 border-dashed border-ink">
      <code className="flex min-w-0 flex-1 items-center truncate px-3 text-[13px]">{url.replace(/^https?:\/\//, "")}</code>
      <button type="button" onClick={copy} className="h-11 shrink-0 border-l-2 border-ink px-4 font-head text-[14px] font-bold hover:bg-ink/5">
        {copied ? "Copied" : label}
      </button>
    </div>
  );
}
