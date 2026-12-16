"use client";

import { useEffect, useRef, useState } from "react";

// Seasonal: the homepage snowfall runs until the end of 30 December 2026,
// India time, and switches itself off from 31 December. After that this
// component renders nothing; delete it (and its <HomeSnowfall /> in
// app/(home)/page.tsx) at leisure.
const SNOWFALL_ENDS_AT = Date.parse("2026-12-31T00:00:00+05:30");

const SPAWN_FOR_MS = 35000; // new flakes keep coming for 15s…
const FADE_AT_MS = 20000; // …and whatever is left melts away from 20s.
const FADE_MS = 2800;
const MAX_FLAKES = 350;
const SCROLL_CLEAR_PX = 24; // scrolling this far clears the settled snow.
const SPRITE_SIZE = 64;

type Flake = {
  x: number;
  y: number;
  /** 0 = far away (small, dim, slow, blurry), 1 = close (larger, brighter). */
  z: number;
  r: number;
  vy: number;
  sway: number;
  swaySpeed: number;
  phase: number;
  opacity: number;
  settled: boolean;
  /** Settled snow melts when the page scrolls. */
  melting: boolean;
  melt: number;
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

/** One soft flake, drawn once: a bright core feathering out to nothing. */
const makeSprite = () => {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const context = sprite.getContext("2d");
  if (!context) return null;
  const half = SPRITE_SIZE / 2;
  const gradient = context.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.28, "rgba(255, 255, 255, 0.92)");
  gradient.addColorStop(0.55, "rgba(246, 249, 255, 0.42)");
  gradient.addColorStop(1, "rgba(240, 245, 255, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return sprite;
};

/**
 * A gentle snowfall over the homepage on arrival. Flakes fall at three
 * apparent depths, soft-edged and swaying on a light, shifting breeze; the
 * nearer ones settle on the hero buttons and along the bottom of the screen.
 * Scrolling melts the settled snow, and after twenty seconds the rest melts
 * too. Draws on one fixed, click-through canvas; skipped for
 * prefers-reduced-motion.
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
    const sprite = makeSprite();
    if (!canvas || !context || !sprite) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Fewer flakes on small screens, so density feels the same.
    const maxFlakes = Math.round(MAX_FLAKES * Math.min(1, Math.max(0.5, window.innerWidth / 1280)));
    const flakes: Flake[] = [];
    let spawned = 0;
    let ledges = readLedges();
    let floor = readFloor();
    const startScrollY = window.scrollY;
    const start = performance.now();
    let last = start;
    let frame = 0;

    const spawn = () => {
      // Most snow is in the distance; only some is close by.
      const z = Math.pow(Math.random(), 1.25);
      // The first quarter start already part-way down the screen, so it is
      // snowing from the first moment rather than "starting" at the top.
      const early = spawned < maxFlakes / 4;
      flakes.push({
        x: Math.random() * (window.innerWidth + 80) - 40,
        y: early ? Math.random() * window.innerHeight * 0.75 : -10 - Math.random() * 40,
        z,
        r: 1.1 + z * 3.4 + Math.random() * 0.6,
        vy: 26 + z * 58 + Math.random() * 14,
        sway: 8 + z * 22 + Math.random() * 10,
        swaySpeed: 0.5 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.45 + z * 0.5,
        settled: false,
        melting: false,
        melt: 1,
      });
      spawned += 1;
    };

    const onScroll = () => {
      if (Math.abs(window.scrollY - startScrollY) < SCROLL_CLEAR_PX) return;
      // The page moved under the settled snow: let it melt, and stop new
      // flakes from landing on ledges that are no longer where they were.
      for (const flake of flakes) if (flake.settled) flake.melting = true;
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
      const t = elapsed / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Spawn evenly across the window, never more than maxFlakes.
      const due = Math.min(maxFlakes, Math.ceil((elapsed / SPAWN_FOR_MS) * maxFlakes * 0.75 + maxFlakes / 4));
      while (spawned < due) spawn();

      // A slow, shifting breeze: two sine waves, so it never quite repeats.
      const wind = Math.sin(t * 0.35) * 10 + Math.sin(t * 0.13 + 1.7) * 6;
      const globalFade = elapsed < FADE_AT_MS ? 1 : Math.max(0, 1 - (elapsed - FADE_AT_MS) / FADE_MS);

      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const flake of flakes) {
        if (!flake.settled) {
          flake.y += flake.vy * dt;
          flake.x += (Math.sin(t * flake.swaySpeed + flake.phase) * flake.sway + wind * (0.4 + flake.z)) * dt;

          // Only nearer flakes land; distant ones fall "past" the page.
          if (flake.z > 0.35) {
            for (const ledge of ledges) {
              if (
                flake.x > ledge.left + 3 &&
                flake.x < ledge.right - 3 &&
                flake.y + flake.r >= ledge.top &&
                flake.y + flake.r <= ledge.top + 7
              ) {
                flake.y = ledge.top - flake.r * (0.3 + Math.random() * 0.5);
                flake.settled = true;
                break;
              }
            }
            if (!flake.settled && flake.y + flake.r >= floor) {
              flake.y = floor - flake.r * (0.3 + Math.random() * 0.6);
              flake.settled = true;
            }
          } else if (flake.y > floor - 40) {
            // Distant flakes thin out into the air near the bottom.
            flake.melt = Math.max(0, flake.melt - dt * 1.5);
          }
        } else if (flake.melting) {
          flake.melt = Math.max(0, flake.melt - dt * 1.4);
        }

        const alpha = flake.opacity * flake.melt * globalFade;
        if (alpha <= 0.01) continue;
        // Distant flakes are drawn softer (bigger halo relative to size).
        const size = flake.r * (flake.settled ? 3.2 : 4 - flake.z * 0.9) * (flake.melting ? 0.7 + 0.3 * flake.melt : 1);
        context.globalAlpha = alpha;
        context.drawImage(sprite, flake.x - size / 2, flake.y - size / 2, size, size);
      }
      context.globalAlpha = 1;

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
