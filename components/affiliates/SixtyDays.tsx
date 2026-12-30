"use client";

import { useEffect, useState } from "react";
import { COOKIE_DAYS } from "@/lib/affiliates/content";

const DAYS = 63; // 9 x 7 on phones, 21 x 3 on wide screens
const RIVAL_DAY = 40;

/** A real calendar from today: move the order day and see whose sale it is. */
export default function SixtyDays() {
  const [order, setOrder] = useState(23);
  const [rival, setRival] = useState(false);
  // Set after load, so a cached page never shows yesterday as today.
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);

  const date = (day: number) => {
    if (!today) return null;
    const value = new Date(today);
    value.setDate(value.getDate() + day);
    return value;
  };
  const long = (day: number) => date(day)?.toLocaleDateString("en-IN", { day: "numeric", month: "long" }) ?? `day ${day}`;
  const owner = (day: number) => (rival && day >= RIVAL_DAY ? "rival" : day <= COOKIE_DAYS ? "you" : "none");
  const result = owner(order);

  return (
    <div>
      <div aria-hidden="true" className="grid grid-cols-9 gap-[3px] sm:gap-1.5 lg:grid-cols-[repeat(21,minmax(0,1fr))]">
        {Array.from({ length: DAYS }, (_, day) => {
          const value = date(day);
          const whose = owner(day);
          const selected = day === order;
          return (
            <button
              key={day}
              type="button"
              tabIndex={-1}
              onClick={() => setOrder(day)}
              style={{ transitionDelay: `${rival ? Math.max(0, day - RIVAL_DAY) * 12 : 0}ms` }}
              className={`flex h-[46px] cursor-pointer flex-col items-center justify-center leading-none transition-colors duration-300 sm:h-[60px] lg:h-[74px] ${
                selected ? "bg-[#10292c] text-white" : whose === "you" ? "bg-[#ff8a1f] text-[#10292c] hover:bg-[#ffa652]" : whose === "rival" ? "bg-[#8fb9b4] text-[#10292c]" : "bg-white text-[#10292c]"
              }`}
            >
              <span className="text-[15px] font-semibold tabular-nums sm:text-[18px]">{value?.getDate() ?? ""}</span>
              {value && (day === 0 || value.getDate() === 1) && <span className="mt-1 text-[12px]">{value.toLocaleDateString("en-IN", { month: "short" })}</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-9 md:mt-10 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <label htmlFor="order-day" className="flex items-baseline justify-between gap-4 text-[17px] font-semibold">
            They order on
            <output htmlFor="order-day" className="font-display text-[28px] font-normal md:text-[38px]">{long(order)}</output>
          </label>
          <input id="order-day" type="range" min={0} max={DAYS - 1} value={order} aria-valuetext={`${long(order)}, ${order} days after the click`} onChange={(event) => setOrder(Number(event.target.value))} className="mt-3 h-11 w-full cursor-pointer accent-[#10292c]" />
          <label className="mt-3 flex min-h-[48px] cursor-pointer items-center gap-3 text-[17px]">
            <input type="checkbox" checked={rival} onChange={(event) => setRival(event.target.checked)} className="h-6 w-6 shrink-0 accent-[#10292c]" />
            They open another affiliate&apos;s link on {long(RIVAL_DAY)}
          </label>
        </div>
        <div aria-live="polite" className="min-h-[150px]">
          <div className="font-display text-[32px] leading-[1.12] md:text-[44px]">{result === "you" ? "This sale is yours" : result === "rival" ? "This one goes to them" : "Just too late"}</div>
          <p className="mt-3 max-w-[460px] text-[17px] leading-[1.6]">
            {result === "you"
              ? order === 0 ? "They clicked your link and bought the same day." : `They clicked your link ${order} ${order === 1 ? "day" : "days"} earlier, and it still counts.`
              : result === "rival" ? "The last link opened before the order gets the commission. If they open yours again, it comes back to you."
              : `Your link lasts ${COOKIE_DAYS} days. Send it again and the count starts over.`}
          </p>
        </div>
      </div>
    </div>
  );
}
