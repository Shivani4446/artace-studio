"use client";

import { useEffect, useRef, useState } from "react";

// Seasonal: the homepage snowfall runs until the end of 30 December 2026,
// India time, and switches itself off from 31 December. After that this
// component renders nothing; delete it (and its <HomeSnowfall /> in
// app/(home)/page.tsx) at leisure.
const SNOWFALL_ENDS_AT = Date.parse("2026-12-31T00:00:00+05:30");

const SPAWN_FOR_MS = 6000; // new flakes stop after this…
const FADE_AT_MS = 10000; // …and everything left fades out from here.
const FADE_MS = 1400;
const MAX_FLAKES = 46; // very light: a few dozen flakes in all.
const SCROLL_CLEAR_PX = 24; // scrolling this far clears the settled snow.

type Flake = {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  /** Settled flakes stay put and fade with `alpha`. */
  settled: boolean;
  alpha: number;
  fading: boolean;
};

/** Elements snow can land on: the hero CTAs, tagged data-snow-ledge. */
const readLedges = () =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-snow-ledge]"))
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight);

/** Where the visible page ends: above the phone tab bar when it shows. */
const readFloor = () => {
  const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--app-bottom-offset")) || 0;
  return window.innerHeight - offset;
};

/**
 * A brief, very light snowfall over the homepage on arrival. Flakes settle
 * on the hero buttons and along the bottom of the screen; scrolling sweeps
 * the settled snow away, and after ten seconds the rest melts too. Draws on
 * one fixed, click-through canvas; skipped for prefers-reduced-motion.
 */
export default function HomeSnowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (Date.now() >= SNOWFALL_ENDS_AT) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setActive(true);
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const flakes: Flake[] = [];
    let spawned = 0;
    let ledges = readLedges();
    let floor = readFloor();
    const startScrollY = window.scrollY;
    const start = performance.now();
    let last = start;
    let frame = 0;

    const spawn = () => {
      const r = 1 + Math.random() * 1.8;
      // The first third start already part-way down the screen, so snow is
      // settling on the buttons and the bottom edge within the ten seconds.
      const early = spawned < MAX_FLAKES / 3;
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: early ? Math.random() * window.innerHeight * 0.55 : -6,
        r,
        vy: 60 + r * 18 + Math.random() * 24,
        drift: 8 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        settled: false,
        alpha: 0.9,
        fading: false,
      });
      spawned += 1;
    };

    const onScroll = () => {
      if (Math.abs(window.scrollY - startScrollY) < SCROLL_CLEAR_PX) return;
      // The page moved under the settled snow: let it melt, and stop new
      // flakes from landing on ledges that are no longer where they were.
      for (const flake of flakes) if (flake.settled) flake.fading = true;
      ledges = [];
    };
    const onResize = () => {
      resize();
      ledges = readLedges();
      floor = readFloor();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const tick = (now: number) => {
      const elapsed = now - start;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Spawn evenly across the first seconds, never more than MAX_FLAKES.
      const due = Math.min(MAX_FLAKES, Math.floor((elapsed / SPAWN_FOR_MS) * MAX_FLAKES));
      while (spawned < due) spawn();

      const globalFade = elapsed < FADE_AT_MS ? 1 : Math.max(0, 1 - (elapsed - FADE_AT_MS) / FADE_MS);

      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const flake of flakes) {
        if (!flake.settled) {
          flake.y += flake.vy * dt;
          flake.x += Math.sin(now / 900 + flake.phase) * flake.drift * dt;
          // Land on the top edge of a CTA…
          for (const ledge of ledges) {
            if (
              flake.x > ledge.left + 2 &&
              flake.x < ledge.right - 2 &&
              flake.y + flake.r >= ledge.top &&
              flake.y + flake.r <= ledge.top + 6
            ) {
              flake.y = ledge.top - flake.r * 0.6;
              flake.settled = true;
              break;
            }
          }
          // …or along the bottom of the screen.
          if (!flake.settled && flake.y + flake.r >= floor) {
            flake.y = floor - flake.r * 0.6;
            flake.settled = true;
          }
        } else if (flake.fading) {
          flake.alpha = Math.max(0, flake.alpha - dt * 2.2);
        }

        const alpha = flake.alpha * globalFade;
        if (alpha <= 0.01) continue;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        context.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        // A faint grey rim keeps a flake visible over white sections too.
        context.shadowColor = `rgba(0, 0, 0, ${0.18 * alpha})`;
        context.shadowBlur = 2;
        context.fill();
      }

      if (globalFade > 0) {
        frame = requestAnimationFrame(tick);
      } else {
        setActive(false);
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55] h-full w-full"
    />
  );
}
