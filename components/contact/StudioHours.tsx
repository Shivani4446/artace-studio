"use client";

import { useEffect, useState } from "react";
import { CLOSE_HOUR, OPEN_HOUR } from "@/lib/contact/content";

const INDIA_OFFSET_MINUTES = 330;
const DAY = 24 * 60;

const clock = (minutes: number) => {
  const m = ((minutes % DAY) + DAY) % DAY;
  const hour = Math.floor(m / 60);
  const rest = m % 60;
  return `${hour % 12 || 12}${rest ? `:${String(rest).padStart(2, "0")}` : ""} ${hour < 12 ? "AM" : "PM"}`;
};

/**
 * The studio's day as a bar, with a marker at the current time in Pune, so
 * "can I call now?" is answered at a glance. Visitors outside India also get
 * the hours in their own time.
 */
export default function StudioHours() {
  // Set after mount: the page is cached, so the server can't know the time.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const minutes = now ? (now.getUTCHours() * 60 + now.getUTCMinutes() + INDIA_OFFSET_MINUTES) % DAY : null;
  const isOpen = minutes !== null && minutes >= OPEN_HOUR * 60 && minutes < CLOSE_HOUR * 60;
  const awayBy = now ? -now.getTimezoneOffset() - INDIA_OFFSET_MINUTES : 0;

  return (
    <div>
      <div className="text-[16px] font-semibold">
        {minutes === null ? "Open 9 AM to 9 PM, India time" : isOpen ? `Open now, until ${clock(CLOSE_HOUR * 60)}` : `Closed now, opens at ${clock(OPEN_HOUR * 60)}`}
      </div>
      <div className="relative mt-3 h-2.5 rounded-full bg-[#d9e3df]" aria-hidden="true">
        <span
          className="absolute inset-y-0 rounded-full bg-[#0d5a4a]"
          style={{ left: `${(OPEN_HOUR / 24) * 100}%`, right: `${100 - (CLOSE_HOUR / 24) * 100}%` }}
        />
        {minutes !== null && (
          <span
            className="rooms-rise absolute -top-1.5 h-[22px] w-[5px] -translate-x-1/2 rounded-full bg-[#e0451f] ring-2 ring-white"
            style={{ left: `${(minutes / DAY) * 100}%` }}
          />
        )}
      </div>
      <div className="relative mt-2 h-5 text-[13px] text-[#4d5f59]" aria-hidden="true">
        <span className="absolute -translate-x-1/2" style={{ left: `${(OPEN_HOUR / 24) * 100}%` }}>9 AM</span>
        <span className="absolute -translate-x-1/2" style={{ left: `${(CLOSE_HOUR / 24) * 100}%` }}>9 PM</span>
      </div>
      <div className="mt-1 min-h-[21px] text-[14px] leading-[1.5] text-[#4d5f59]">
        {minutes !== null && `It's ${clock(minutes)} in Pune. `}
        {now && awayBy !== 0 && `Our hours are ${clock(OPEN_HOUR * 60 + awayBy)} to ${clock(CLOSE_HOUR * 60 + awayBy)} your time.`}
      </div>
    </div>
  );
}
