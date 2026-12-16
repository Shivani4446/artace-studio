"use client";

import { useEffect, useState } from "react";
import { getActivePromotion, type Promotion } from "./promotion";

/**
 * The live site offer. Switches over by itself when a seasonal campaign ends
 * while the page is open, so nobody is shown a code that has just expired.
 */
export const useActivePromotion = (): Promotion => {
  const [promotion, setPromotion] = useState<Promotion>(() => getActivePromotion());

  useEffect(() => {
    // Re-check on mount: a cached page may have been rendered before the end.
    setPromotion(getActivePromotion());
    const { endsAt } = getActivePromotion();
    if (endsAt === null) return;
    const delay = endsAt - Date.now();
    // setTimeout overflows past ~24.8 days; a page is never open that long.
    if (delay <= 0 || delay > 2_147_000_000) return;
    const timer = window.setTimeout(() => setPromotion(getActivePromotion()), delay + 50);
    return () => window.clearTimeout(timer);
  }, []);

  return promotion;
};

/** Days/hours/minutes/seconds left until `endsAt`, ticking every second. */
export const useCountdown = (endsAt: number | null) => {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (endsAt === null) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  // null until mounted, so server and client render the same markup.
  if (endsAt === null || now === null) return null;
  const left = Math.max(0, endsAt - now);
  return {
    days: Math.floor(left / 86_400_000),
    hours: Math.floor(left / 3_600_000) % 24,
    minutes: Math.floor(left / 60_000) % 60,
    seconds: Math.floor(left / 1000) % 60,
  };
};
