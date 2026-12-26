"use client";

import { useId } from "react";

// Broad overlapping strokes, drawn in a 400 x 500 box and stretched to fit.
const STROKES = [
  { d: "M-20 50C120 10 280 90 430 30", width: 130 },
  { d: "M430 130C290 180 120 90 -30 160", width: 125 },
  { d: "M-20 240C110 190 290 280 430 215", width: 125 },
  { d: "M430 320C280 360 130 270 -30 335", width: 125 },
  { d: "M-20 415C130 370 270 450 430 395", width: 125 },
  { d: "M430 480C280 505 120 455 -30 490", width: 110 },
];

// Each stroke is a bundle of bristles that run at slightly different speeds, so
// its leading edge is ragged like a loaded brush, not a clean wipe.
const BRISTLES = [0.12, 0, 0.2, 0.05, 0.26, 0.09, 0.17];

/**
 * Paints an image onto blank canvas, stroke by stroke. Give it a new `key` to
 * replay. Pure CSS (.portrait-stroke in globals.css), so it runs before
 * hydration and is skipped for visitors who prefer reduced motion.
 */
export default function PaintedCanvas({
  src,
  alt,
  aspect = 0.8,
  under,
  align = "xMidYMid",
}: {
  src: string;
  alt: string;
  aspect?: number;
  /** What is already on the canvas, to be painted over. Blank by default. */
  under?: string | null;
  align?: "xMidYMid" | "xMidYMin";
}) {
  const maskId = `paint-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const height = 500;
  const width = height * aspect;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={alt} className="block h-full w-full bg-[#f3ecdf]">
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
        <g transform={`scale(${width / 400} 1)`}>
          {STROKES.map((stroke, index) =>
            BRISTLES.map((lag, bristle) => {
              const spacing = stroke.width / BRISTLES.length;
              return (
                <path
                  key={`${index}-${bristle}`}
                  d={stroke.d}
                  transform={`translate(0 ${(bristle - (BRISTLES.length - 1) / 2) * spacing})`}
                  pathLength={1}
                  fill="none"
                  stroke="#fff"
                  strokeWidth={spacing + 3}
                  strokeLinecap="round"
                  className="portrait-stroke"
                  style={{ animationDelay: `${(0.25 + index * 0.3 + lag).toFixed(2)}s` }}
                />
              );
            })
          )}
          <rect width="400" height="500" fill="#fff" className="portrait-stroke-fill" />
        </g>
      </mask>
      {under && (
        <image href={under} width={width} height={height} preserveAspectRatio={`${align} slice`} />
      )}
      <image
        href={src}
        width={width}
        height={height}
        preserveAspectRatio={`${align} slice`}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}
