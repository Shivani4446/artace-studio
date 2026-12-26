"use client";

import { useEffect, useState } from "react";
import { SAMPLE_BY_TYPE } from "@/lib/custom-portraits/gallery";
import PaintedCanvas from "./PaintedCanvas";
import { usePortraitOrder } from "./PortraitOrderProvider";

const SOFA_WIDTH = 84;
const SOFA_HEIGHT = 33;
const FLOOR = 12;
const SCENE_RATIO = 1.15;

const pct = (value: number, of: number) => `${(value / of) * 100}%`;
const moves =
  "transition-[left,bottom,width,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

/** The portrait at true scale above an 84-inch sofa, or close up. All scene units are inches. */
export default function PortraitPreview() {
  const { portraitType, width: chosenWidth, height: chosenHeight, estimate, photos } = usePortraitOrder();
  const [view, setView] = useState<"wall" | "close">("wall");
  const photo = photos[0] ?? null;
  const sample = SAMPLE_BY_TYPE[portraitType];

  // Show the photo being painted as soon as there is one.
  useEffect(() => {
    if (photo?.id) setView("close");
  }, [photo?.id]);

  // While a custom size is half typed, keep showing something sensible.
  const width = estimate ? chosenWidth : 12;
  const height = estimate ? chosenHeight : 12;

  const sceneHeight = Math.max(104, FLOOR + SOFA_HEIGHT + 6 + height + 8, (width + 24) / SCENE_RATIO);
  const sceneWidth = sceneHeight * SCENE_RATIO;
  const bottom = Math.max(FLOOR + SOFA_HEIGHT + 6, FLOOR + 58 - height / 2);
  const aspect = width / height;

  return (
    <div className="overflow-hidden rounded-[20px] bg-[#dccbb2]">
      <div className="relative" style={{ aspectRatio: SCENE_RATIO }}>
        {view === "wall" ? (
          <div
            className="absolute inset-0 bg-[linear-gradient(115deg,#ecdfca,#d8c5a8)]"
            role="img"
            aria-label={`A ${width} by ${height} inch portrait shown to scale above an 84 inch sofa`}
          >
            <div className={`absolute inset-x-0 bottom-0 bg-[#a07a57] ${moves}`} style={{ height: pct(FLOOR, sceneHeight) }} />
            <div
              className={`absolute overflow-hidden shadow-[3px_6px_10px_rgba(60,35,15,0.4)] ${moves}`}
              style={{
                width: pct(width, sceneWidth),
                height: pct(height, sceneHeight),
                left: pct((sceneWidth - width) / 2, sceneWidth),
                bottom: pct(bottom, sceneHeight),
              }}
            >
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- local blob preview
                <img src={photo.preview} alt="" className="h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- already web-sized, and it resizes with the canvas
                <img src={sample.src} alt="" className="h-full w-full object-cover" style={{ objectPosition: sample.focus }} />
              )}
            </div>
            <svg
              viewBox="0 0 84 33"
              aria-hidden="true"
              className={`absolute ${moves}`}
              style={{
                width: pct(SOFA_WIDTH, sceneWidth),
                height: pct(SOFA_HEIGHT, sceneHeight),
                left: pct((sceneWidth - SOFA_WIDTH) / 2, sceneWidth),
                bottom: pct(FLOOR - 5, sceneHeight),
              }}
            >
              <path d="M10 28H13L12 33H10.6ZM71 28H74L73.4 33H72Z" fill="#3b2519" />
              <rect x="7" y="1" width="70" height="22" rx="4" fill="#5d2a2d" />
              <path d="M42 2V17" stroke="#431c20" strokeWidth="0.5" />
              <rect x="8" y="15" width="34" height="9" rx="2.5" fill="#743a3a" />
              <rect x="42" y="15" width="34" height="9" rx="2.5" fill="#743a3a" />
              <rect x="6" y="22" width="72" height="7" rx="2" fill="#4a2024" />
              <rect x="0" y="9" width="10" height="20" rx="4" fill="#6a3133" />
              <rect x="74" y="9" width="10" height="20" rx="4" fill="#5d2a2d" />
              <rect x="12" y="6" width="12" height="11" rx="2" fill="#eab658" transform="rotate(-9 18 12)" />
            </svg>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[linear-gradient(115deg,#ecdfca,#d8c5a8)] p-[7%]">
            <div
              className="max-h-full max-w-full overflow-hidden shadow-[8px_16px_30px_rgba(60,35,15,0.4)]"
              style={aspect > SCENE_RATIO ? { width: "100%", aspectRatio: aspect } : { height: "100%", aspectRatio: aspect }}
            >
              {photo ? (
                <PaintedCanvas key={photo.id} src={photo.preview} alt="Your photo, previewed on canvas" aspect={aspect} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- already web-sized, and it resizes with the canvas
                <img src={sample.src} alt="" className="h-full w-full object-cover" style={{ objectPosition: sample.focus }} />
              )}
            </div>
          </div>
        )}
      </div>
      <div className="flex min-h-[72px] flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-[#fbf6ec] px-4 py-3">
        <p className="min-w-[180px] flex-1 text-[13px] leading-snug text-[#5d5046]">
        {view === "wall"
          ? `${width}" x ${height}", drawn to scale. The sofa is 84" wide.`
          : photo
            ? "Your photo on canvas, as a preview. Your artist paints the real one by hand."
            : "A portrait we painted for a customer. Add your photo to see yours."}
        </p>
        <div className="flex shrink-0 rounded-full bg-[#eadfce] p-1">
          {(
            [
              ["wall", "On the wall"],
              ["close", "Close up"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={`min-h-[40px] rounded-full px-3.5 text-[13px] font-medium transition-colors ${
                view === value ? "bg-[#1f1f1f] text-white" : "text-[#4d4038] hover:text-black"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
