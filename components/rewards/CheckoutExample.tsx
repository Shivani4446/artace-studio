"use client";

import { useState } from "react";
import { POINTS_PER_RUPEE_SPENT, POINT_VALUE_INR } from "@/lib/rewards/constants";
import { rupees } from "@/lib/rewards/content";

const PRICE = 12000;
const OFFERS = [
  { id: "points", label: "150 points", amount: 150 * POINT_VALUE_INR },
  { id: "code", label: "15% discount code", amount: PRICE * 0.15 },
  { id: "gift", label: "₹1,000 gift card", amount: 1000 },
] as const;

/** An order summary the visitor can add offers to, showing that they combine. */
export default function CheckoutExample() {
  const [on, setOn] = useState<string[]>(["points"]);
  const total = OFFERS.reduce((sum, { id, amount }) => (on.includes(id) ? sum - amount : sum), PRICE);

  return (
    <div className="rounded-[14px] border-2 border-[#2a1508] bg-white p-5 tabular-nums sm:p-8">
      <div className="flex items-baseline justify-between gap-4 pb-4 text-[17px]">
        <span>Example painting</span>
        <span>{rupees(PRICE)}</span>
      </div>
      <fieldset className="border-y border-dashed border-[#2a1508]/40 py-2">
        <legend className="sr-only">Offers to add to the order</legend>
        {OFFERS.map(({ id, label, amount }) => {
          const checked = on.includes(id);
          return (
            <label key={id} className="flex min-h-[54px] cursor-pointer items-center gap-3.5 text-[17px]">
              <input
                type="checkbox"
                checked={checked}
                onChange={() => setOn(checked ? on.filter((item) => item !== id) : [...on, id])}
                className="h-[22px] w-[22px] shrink-0 accent-[#7b1e2b]"
              />
              <span className="flex-1">{label}</span>
              <span className={checked ? "font-semibold text-[#7b1e2b]" : "text-[#6b4a3a]"}>{checked ? `-${rupees(amount)}` : "Not added"}</span>
            </label>
          );
        })}
      </fieldset>
      <div aria-live="polite">
        <div className="flex items-baseline justify-between gap-4 pt-5">
          <span className="text-[17px] font-semibold">You pay</span>
          <span className="font-display text-[34px] leading-none md:text-[42px]">{rupees(total)}</span>
        </div>
        <div className="mt-4 text-[16px] text-[#5b3a2a]">
          And you earn {Math.floor(total * POINTS_PER_RUPEE_SPENT)} new points on what you pay.
        </div>
      </div>
    </div>
  );
}
