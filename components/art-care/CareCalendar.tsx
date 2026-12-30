"use client";

import { useEffect, useState } from "react";
import { CloudRain } from "lucide-react";
import { MONSOON, MONTHS, tasksFor } from "@/lib/art-care-content";

/** A year of care, opened at the visitor's current month. */
export default function CareCalendar() {
  const [month, setMonth] = useState(0);
  const [current, setCurrent] = useState<number | null>(null);
  // After mount: the page is prerendered, so the server's month may be stale.
  useEffect(() => {
    const now = new Date().getMonth();
    setMonth(now);
    setCurrent(now);
  }, []);
  const tasks = tasksFor(month);

  return (
    <div>
      <div role="group" aria-label="Month" className="grid grid-cols-4 gap-1.5 md:grid-cols-6 lg:grid-cols-12">
        {MONTHS.map((name, index) => {
          const selected = index === month;
          const wet = MONSOON.includes(index);
          const extra = tasksFor(index).length - 1;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              aria-label={`${name}${wet ? ", monsoon" : ""}`}
              onClick={() => setMonth(index)}
              className={`app-press flex h-[84px] flex-col justify-between rounded-[8px] p-2.5 text-left transition-colors lg:h-[112px] ${
                selected ? "bg-[#ff8a4c] text-[#102636]" : wet ? "bg-[#3f7ea3] text-white hover:bg-[#4d90b8]" : "bg-white/12 text-white hover:bg-white/22"
              }`}
            >
              <span className="flex w-full items-center justify-between text-[16px] font-semibold">
                {name.slice(0, 3)}
                {wet && <CloudRain className="h-[18px] w-[18px]" aria-hidden="true" />}
              </span>
              <span className="flex gap-1" aria-hidden="true">
                {Array.from({ length: extra + 1 }, (_, dot) => (
                  <span key={dot} className="h-2 w-2 rounded-full bg-current" />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-8 grid gap-8 md:mt-12 lg:grid-cols-[300px_1fr] lg:gap-12">
        <div>
          <h3 className="font-display text-[40px] leading-none md:text-[56px]">{MONTHS[month]}</h3>
          <div className="mt-3 text-[16px] text-white/80">
            {[month === current && "This month", MONSOON.includes(month) && "Monsoon in most of India"].filter(Boolean).join(". ") || `${tasks.length === 1 ? "One quick job" : `${tasks.length} quick jobs`}`}
          </div>
        </div>
        <ul key={month} className="grid min-h-[150px] content-start gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map(({ title, text }) => (
            <li key={title} className="rooms-rise border-t border-white/35 py-4">
              <div className="text-[18px] font-semibold">{title}</div>
              <p className="mt-1.5 text-[16px] leading-[1.6] text-white/85">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
