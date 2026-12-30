"use client";

import type { ReactNode } from "react";
import { scrollToBrief } from "./BriefProvider";

export default function StartBriefButton({ className, children }: { className: string; children: ReactNode }) {
  return (
    <button type="button" onClick={scrollToBrief} className={className}>
      {children}
    </button>
  );
}
