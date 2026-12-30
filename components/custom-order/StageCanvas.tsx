"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { animate, useInView } from "framer-motion";

const STAGES = [
  { label: "Sketch", at: 0, text: "First a sketch, so you can see the composition and ask for changes." },
  { label: "Colours", at: 50, text: "Then the main colours go down across the whole canvas." },
  { label: "Finished", at: 100, text: "Detail and highlights come last, worked up by hand." },
];

const SIZES = "(max-width: 480px) 88vw, 400px";

/** Uncovers a layer from left to right behind a soft, slanted edge. progress is 0 to 1. */
const reveal = (progress: number): CSSProperties => {
  const edge = progress * 125;
  const mask = `linear-gradient(100deg, #000 ${edge - 25}%, transparent ${edge}%)`;
  return { maskImage: mask, WebkitMaskImage: mask };
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** A canvas the visitor can take from pencil sketch to finished painting. Plays once by itself. */
export default function StageCanvas() {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const canvasRef = useRef<HTMLDivElement>(null);
  // On phones the canvas starts below the fold, so wait until it can be seen.
  const inView = useInView(canvasRef, { once: true, amount: 0.5 });
  const controls = useRef<ReturnType<typeof animate> | null>(null);

  const show = (value: number) => {
    progressRef.current = value;
    setProgress(value);
  };

  const playTo = (target: number, duration: number, delay = 0) => {
    controls.current?.stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return show(target);
    controls.current = animate(progressRef.current, target, { duration, delay, ease: "easeInOut", onUpdate: show });
  };

  useEffect(() => {
    if (!inView) return;
    playTo(100, 5.5, 0.6);
    return () => controls.current?.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- plays once, when first seen
  }, [inView]);

  const stage = progress < 25 ? STAGES[0] : progress < 80 ? STAGES[1] : STAGES[2];

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <div ref={canvasRef} className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#f4ecdc] shadow-[0_36px_70px_-22px_rgba(0,0,0,0.7),0_0_0_10px_#f7f1e6]">
        <Image src="/custom-order/stage-sketch.webp" alt="Pencil sketch of a garden path with autumn trees" fill priority sizes={SIZES} className="object-cover" />
        <Image src="/custom-order/stage-colour.webp" alt="" fill sizes={SIZES} className="object-cover" style={reveal(clamp(progress / 50))} />
        <Image
          src="/custom-order/stage-finished.webp"
          alt="The finished painting: red and gold trees, white flowers and a wooden fence"
          fill
          sizes={SIZES}
          className="object-cover"
          style={reveal(clamp((progress - 50) / 50))}
        />
      </div>

      <div className="mt-7">
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(progress)}
          aria-label="Painting stage"
          aria-valuetext={stage.label}
          onChange={(event) => {
            controls.current?.stop();
            show(Number(event.target.value));
          }}
          className="h-8 w-full cursor-pointer accent-[#f0a04b]"
        />
        <div className="flex justify-between">
          {STAGES.map((item) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={item.label === stage.label}
              onClick={() => playTo(item.at, 1.4)}
              className={`min-h-[44px] px-1 text-[14px] font-semibold transition-colors ${
                item.label === stage.label ? "text-[#f0a04b]" : "text-white/70 hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="min-h-[66px] text-[14px] leading-[1.55] text-white/80">
          {stage.text} <span className="text-white/60">Stages illustrated from a finished painting in our shop.</span>
        </div>
      </div>
    </div>
  );
}
