"use client";

import { useEffect, useState } from "react";

/** How fast this page opened for this visitor. Left out if it was slow or can't be measured. */
export default function PageSpeed() {
  const [seconds, setSeconds] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
      // After an in-app link the entry describes an earlier page, so skip it.
      if (!entry || new URL(entry.name).pathname !== window.location.pathname) return;
      const time = entry.domContentLoadedEventEnd / 1000;
      if (time > 0 && time < 2) setSeconds(Math.max(0.1, time).toFixed(1));
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div>
      <h3 className="font-display text-[30px] leading-[1.15] md:text-[42px]">You&apos;re using her work right now</h3>
      <p className="mt-4 max-w-[460px] text-[18px] leading-[1.65]">
        {seconds ? <>This page opened in <strong className="font-semibold">{seconds} seconds</strong> on your device. </> : null}
        Every painting you open, search you run and order you place goes through systems she looks after.
      </p>
    </div>
  );
}
