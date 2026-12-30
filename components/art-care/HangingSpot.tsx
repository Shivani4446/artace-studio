"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { SPOTS } from "@/lib/art-care-content";

const X_OF = { sun: 150, inside: 420, damp: 706 } as const;

/** A room with a sunny window and a damp wall; the visitor moves the painting. */
export default function HangingSpot() {
  const [id, setId] = useState<(typeof SPOTS)[number]["id"]>("sun");
  const spot = SPOTS.find((item) => item.id === id) ?? SPOTS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-stretch lg:gap-0">
      <div className="overflow-hidden rounded-[16px] bg-[#f3ead9] lg:rounded-r-none">
        <svg viewBox="0 0 840 500" role="img" aria-label={`A room with the painting ${spot.label.toLowerCase()}`} className="block h-auto w-full max-sm:-ml-[2%] max-sm:w-[104%]">
          <rect width="840" height="500" fill="#f3ead9" />
          <rect y="420" width="840" height="80" fill="#b98a5e" />
          <rect y="412" width="840" height="9" fill="#fffaf0" />
          {/* Window and the light it throws */}
          <rect x="22" y="60" width="58" height="230" fill="#fff" />
          <rect x="30" y="68" width="42" height="104" fill="#bfe1f2" />
          <rect x="30" y="180" width="42" height="102" fill="#bfe1f2" />
          <path d="M80 62 L268 128 L268 420 L80 290 Z" fill="#ffc648" opacity="0.42" />
          {/* Damp outside wall */}
          <path d="M840 0 H600 C612 60 588 110 606 170 C622 232 590 280 612 340 C624 372 604 396 612 412 H840 Z" fill="#c9d0c4" />
          <path d="M840 40 H668 C690 96 640 140 664 204 C690 262 646 318 678 412 H840 Z" fill="#a9b5a8" />
          {[[640, 120, 9], [656, 300, 7], [806, 330, 13], [786, 376, 8], [630, 226, 6], [812, 96, 9]].map(([cx, cy, r]) => (
            <circle key={cx} cx={cx} cy={cy} r={r} fill="#7f9080" />
          ))}
          {/* Sofa */}
          <g fill="#2f6f7e">
            <rect x="300" y="318" width="240" height="82" rx="16" />
            <rect x="284" y="346" width="36" height="66" rx="12" />
            <rect x="520" y="346" width="36" height="66" rx="12" />
          </g>
          <rect x="318" y="362" width="202" height="34" rx="8" fill="#3d8596" />
          {/* The painting */}
          <g className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: `translate(${X_OF[id]}px, 150px)` }}>
            <rect x="-66" y="-46" width="132" height="152" fill="#5a2d14" />
            <image href="/custom-order/stage-finished.webp" x="-58" y="-38" width="116" height="136" preserveAspectRatio="xMidYMid slice" style={{ filter: id === "sun" ? "saturate(0.35) brightness(1.3)" : id === "damp" ? "saturate(0.6) brightness(0.8)" : "none", transition: "filter 1.2s ease" }} />
          </g>
        </svg>
      </div>
      <div className="flex flex-col justify-between gap-6 rounded-[16px] bg-white p-5 sm:p-7 lg:rounded-l-none">
        <fieldset>
          <legend className="text-[15px] font-semibold">Move the painting</legend>
          <div className="mt-3 flex flex-col gap-2">
            {SPOTS.map((item) => (
              <label key={item.id} className="flex min-h-[50px] cursor-pointer items-center gap-3 rounded-[10px] border border-[#102636]/25 px-4 text-[16px] transition-colors hover:border-[#102636] has-checked:border-[#102636] has-checked:bg-[#102636] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#102636]">
                <input type="radio" name="spot" checked={id === item.id} onChange={() => setId(item.id)} className="sr-only" />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div aria-live="polite" className="min-h-[150px]">
          <div className={`flex items-center gap-2.5 font-display text-[25px] leading-tight ${spot.good ? "text-[#17693f]" : "text-[#b5361a]"}`}>
            {spot.good ? <Check className="h-6 w-6 shrink-0" strokeWidth={3} aria-hidden="true" /> : <X className="h-6 w-6 shrink-0" strokeWidth={3} aria-hidden="true" />}
            {spot.verdict}
          </div>
          <p className="mt-2 text-[16px] leading-[1.6] text-[#40525e]">{spot.text}</p>
        </div>
      </div>
    </div>
  );
}
