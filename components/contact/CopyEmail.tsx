"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { EMAIL } from "@/lib/contact/content";

/** For visitors whose device has no mail app set up, where mailto: does nothing. */
export default function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: the address is on screen to select.
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Copy email address"
      className="app-press inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[10px] px-3 text-[14px] font-medium text-[#0d5a4a] hover:bg-[#e8f0ed]"
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
