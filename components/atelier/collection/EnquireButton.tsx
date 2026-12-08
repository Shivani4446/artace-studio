"use client";

import { SELECT_PIECE_EVENT } from "./PrivateViewingForm";

/** Scrolls to the private viewing form with this piece preselected. */
export default function EnquireButton({ pieceId, label }: { pieceId: number; label: string }) {
  return (
    <a
      href="#private-viewing"
      onClick={() => window.dispatchEvent(new CustomEvent(SELECT_PIECE_EVENT, { detail: pieceId }))}
      className="text-[12px] uppercase tracking-[0.28em] text-[#f4efe6]/70 underline decoration-[#c9a961]/50 underline-offset-[10px] transition-colors duration-500 hover:text-[#c9a961] hover:decoration-[#c9a961]"
    >
      {label}
    </a>
  );
}
