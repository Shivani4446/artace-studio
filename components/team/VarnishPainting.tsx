"use client";

import { useState } from "react";
import Image from "next/image";

const PAINTING = { src: "/reviews/radha-krishna.webp", width: 640, height: 654, sizes: "(max-width: 767px) 92vw, 560px" };

/** Drag across a painting to see what a coat of varnish does to it. */
export default function VarnishPainting() {
  const [coat, setCoat] = useState(42);
  return (
    <div>
      <div className="relative overflow-hidden rounded-[2px] shadow-[0_30px_50px_-24px_rgba(16,35,77,0.65)] has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-[#10234d]">
        <Image {...PAINTING} alt="Radha Krishna painting, shown dull before varnish and bright after it" className="h-auto w-full brightness-[1.12] contrast-[0.68] saturate-[0.5]" />
        <Image {...PAINTING} alt="" className="absolute inset-0 h-full w-full contrast-[1.05] saturate-[1.12]" style={{ clipPath: `inset(0 ${100 - coat}% 0 0)` }} />
        {/* Wet edge and the gloss just behind it */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-[22%] -translate-x-full bg-[linear-gradient(100deg,transparent,rgba(255,255,255,0.4)_70%,transparent)]" style={{ left: `${coat}%` }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white" style={{ left: `${coat}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[20px] font-semibold text-[#10234d] shadow-[0_6px_16px_rgba(0,0,0,0.35)]">↔</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={coat}
          onChange={(event) => setCoat(Number(event.target.value))}
          aria-label="Varnish the painting"
          aria-valuetext={`${coat}% varnished`}
          className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
      <p className="mt-4 text-[16px]">{coat >= 97 ? "Finished. That's what a clear coat does." : "Drag across to varnish it."}</p>
    </div>
  );
}
