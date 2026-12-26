"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock } from "lucide-react";
import {
  DELIVERY_DAYS_INDIA,
  PAINTING_DAYS,
  REVIEW_DAYS,
  formatDay,
  getUpcomingOccasions,
  type OccasionDeadline,
} from "@/lib/custom-portraits/occasions";
import { scrollToEstimator, trackPortrait, usePortraitOrder } from "./PortraitOrderProvider";

/** The current time, or null until mounted so server and client markup match. */
export const useNow = (intervalMs = 30_000) => {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
};

export function NextDeadlineLine() {
  const now = useNow();
  const next = now === null ? null : getUpcomingOccasions(now, 1)[0];
  return (
    <li className="flex min-h-[23px] items-start gap-2.5">
      <Clock className="mt-[3px] h-4 w-4 shrink-0 text-[#eab658]" strokeWidth={2.5} />
      {next
        ? `For ${next.name}, order by ${formatDay(next.orderBy)}`
        : "About two weeks from photo to front door in India"}
    </li>
  );
}

const timeLeft = (closesAt: number, now: number) => {
  const left = Math.max(0, closesAt - now);
  return [
    { unit: "days", value: Math.floor(left / 86_400_000) },
    { unit: "hours", value: Math.floor(left / 3_600_000) % 24 },
    { unit: "minutes", value: Math.floor(left / 60_000) % 60 },
  ];
};

const LEAD_TIME = [
  { label: "Photo review", days: REVIEW_DAYS, colour: "bg-[#eab658]" },
  { label: "Painting", days: PAINTING_DAYS, colour: "bg-[#d5774b]" },
  { label: "Delivery in India", days: DELIVERY_DAYS_INDIA, colour: "bg-[#fbf6ec]" },
];

export default function OccasionDeadlines() {
  const { neededBy, setNeededBy } = usePortraitOrder();
  const now = useNow();
  const [next, ...later] = now === null ? [] : getUpcomingOccasions(now, 4);

  const choose = (occasion: OccasionDeadline) => {
    setNeededBy({ label: occasion.name, date: occasion.date });
    trackPortrait("occasion_selected", { occasion: occasion.name });
    scrollToEstimator();
  };

  return (
    <section className="bg-[#4a2024] px-4 py-14 text-[#fbf6ec] sm:px-6 md:px-12 md:py-20">
      <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-display text-[30px] leading-[1.1] md:text-[44px]">
            If it&apos;s a gift, the date to watch is two weeks earlier
          </h2>
          <p className="mt-4 max-w-[480px] text-[16px] leading-[1.65] text-[#fbf6ec]/80 md:text-[17px]">
            A hand-painted portrait can&apos;t be rushed on the last day. This is where the time goes.
          </p>
          <div className="mt-8 flex h-3 gap-1 overflow-hidden rounded-full" aria-hidden="true">
            {LEAD_TIME.map(({ label, days, colour }) => (
              <span key={label} className={colour} style={{ flexGrow: days }} />
            ))}
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-[15px]">
            {LEAD_TIME.map(({ label, days, colour }) => (
              <li key={label} className="flex items-center gap-3">
                <span className={`h-2.5 w-2.5 rounded-full ${colour}`} aria-hidden="true" />
                <span className="flex-1">{label}</span>
                <span className="text-[#fbf6ec]/75">up to {days} days</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] leading-relaxed text-[#fbf6ec]/70">
            Typical times. We confirm your exact date after seeing your photo. Allow longer outside India.
          </p>
        </div>

        <div className="min-h-[420px]">
          {next && now !== null && (
            <div className="app-fade-enter">
              <div className="rounded-[18px] bg-[#fbf6ec] p-6 text-[#1f1f1f] md:p-8">
                <h3 className="font-display text-[24px] leading-tight md:text-[30px]">
                  {next.name}: order by {formatDay(next.orderBy)}
                </h3>
                <dl className="mt-5 grid grid-cols-3 gap-3">
                  {timeLeft(next.closesAt, now).map(({ unit, value }) => (
                    <div key={unit} className="flex flex-col-reverse rounded-[12px] bg-[#f0e4d0] py-3 text-center">
                      <dt className="text-[13px] text-[#6a5a4c]">{unit}</dt>
                      <dd className="font-display text-[30px] leading-tight tabular-nums md:text-[38px]">{value}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  onClick={() => choose(next)}
                  className="app-press mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#1f1f1f] px-6 text-[16px] font-medium text-white transition-colors hover:bg-black"
                >
                  Start a portrait for {next.name}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <ul className="mt-3">
                {later.map((occasion) => (
                  <li key={occasion.date}>
                    <button
                      type="button"
                      onClick={() => choose(occasion)}
                      className="group flex min-h-[56px] w-full items-center gap-3 border-b border-[#fbf6ec]/20 text-left text-[15px]"
                    >
                      <span className="font-display text-[18px]">{occasion.name}</span>
                      <span className="ml-auto text-[#fbf6ec]/80">order by {formatDay(occasion.orderBy)}</span>
                      {neededBy?.date === occasion.date ? (
                        <Check className="h-4 w-4 text-[#eab658]" aria-label="Selected" />
                      ) : (
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
