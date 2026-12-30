"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { MIN_REDEMPTION_POINTS, POINTS_PER_RUPEE_SPENT, POINT_VALUE_INR, PROGRAM_NAME } from "@/lib/rewards/constants";
import { rupees, type PassbookPainting } from "@/lib/rewards/content";

const pointsFor = (price: number) => Math.floor(price * POINTS_PER_RUPEE_SPENT);
const cell = "border-b border-[#7b1e2b]/15 py-0 align-middle";

/**
 * An example passbook. Tapping a painting enters it as an order, the same way
 * the real ledger in the customer's account fills up.
 */
export default function Passbook({ paintings }: { paintings: PassbookPainting[] }) {
  const [bought, setBought] = useState<string[]>([paintings[0].slug]);
  const [used, setUsed] = useState(false);

  const toggle = (slug: string) => {
    setUsed(false);
    setBought((current) => (current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]));
  };

  let balance = 0;
  const rows = bought.flatMap((slug) => {
    const painting = paintings.find((item) => item.slug === slug);
    if (!painting) return [];
    const points = pointsFor(painting.price);
    balance += points;
    return [{ ...painting, points, balance }];
  });
  const total = balance;
  const ready = total >= MIN_REDEMPTION_POINTS;
  // Ruled blank lines hold the height, so nothing below jumps as rows fill in.
  const blanks = Math.max(0, paintings.length - rows.length - (used ? 1 : 0));

  return (
    <div>
      <div className="text-[16px] font-semibold" id="passbook-hint">
        Tap paintings to see the points add up
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2.5 sm:gap-3" role="group" aria-labelledby="passbook-hint">
        {paintings.map(({ slug, name, image, price }) => {
          const added = bought.includes(slug);
          return (
            <button
              key={slug}
              type="button"
              aria-pressed={added}
              aria-label={`${name}, ${rupees(price)}`}
              onClick={() => toggle(slug)}
              className={`app-press group relative aspect-square overflow-hidden rounded-[12px] bg-white outline-offset-2 transition-shadow focus-visible:outline-3 focus-visible:outline-[#2a1508] ${
                added ? "shadow-[0_0_0_3px_#7b1e2b]" : "shadow-[0_0_0_1px_rgba(42,21,8,0.25)] hover:shadow-[0_0_0_2px_#2a1508]"
              }`}
            >
              {image ? (
                <Image src={image} alt="" fill sizes="(max-width: 1023px) 24vw, 130px" className="object-cover" />
              ) : (
                <span className="px-2 text-[15px] font-semibold">{rupees(price)}</span>
              )}
              <span
                aria-hidden="true"
                className={`absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full ${added ? "bg-[#7b1e2b] text-white" : "bg-white text-[#2a1508]"}`}
              >
                {added ? <Check className="h-4 w-4" strokeWidth={3} /> : <Plus className="h-4 w-4" strokeWidth={2.5} />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 overflow-hidden rounded-[14px] bg-white text-[#2a1508] shadow-[0_18px_40px_-18px_rgba(70,30,0,0.55)]">
        <div className="flex items-baseline justify-between gap-4 bg-[#7b1e2b] px-4 py-3 text-white sm:px-6">
          <span className="font-display text-[20px]">{PROGRAM_NAME}</span>
          <span className="text-[14px] text-white/85">Example passbook</span>
        </div>
        <table className="w-full table-fixed text-left text-[15px] tabular-nums">
          <caption className="sr-only">Example orders with the points earned and the running balance</caption>
          <thead className="text-[13px] text-[#6b4a3a]">
            <tr>
              <th scope="col" className={`${cell} h-10 w-[46%] pl-4 font-medium sm:pl-6`}>Order</th>
              <th scope="col" className={`${cell} text-right font-medium`}>Points</th>
              <th scope="col" className={`${cell} pr-4 text-right font-medium sm:pr-6`}>Balance</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} className="rewards-entry">
                <td className={`${cell} h-[50px] pl-4 leading-tight sm:pl-6`}>
                  <span className="block truncate font-medium">{row.name}</span>
                  <span className="text-[13px] text-[#6b4a3a]">{rupees(row.price)}</span>
                </td>
                <td className={`${cell} text-right`}>+{row.points}</td>
                <td className={`${cell} pr-4 text-right font-semibold sm:pr-6`}>{row.balance}</td>
              </tr>
            ))}
            {used && (
              <tr className="rewards-entry bg-[#fdf1d0]">
                <td className={`${cell} h-[50px] pl-4 leading-tight sm:pl-6`}>
                  <span className="block truncate font-medium">Next painting</span>
                  <span className="text-[13px] text-[#6b4a3a]">{rupees(total * POINT_VALUE_INR)} off</span>
                </td>
                <td className={`${cell} text-right text-[#a3271d]`}>-{total}</td>
                <td className={`${cell} pr-4 text-right font-semibold sm:pr-6`}>0</td>
              </tr>
            )}
            {Array.from({ length: blanks }, (_, index) => (
              <tr key={`blank-${index}`} aria-hidden="true">
                <td colSpan={3} className={`${cell} h-[50px]`} />
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex min-h-[84px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-6">
          <div aria-live="polite" className="text-[16px] font-semibold leading-snug">
            {used
              ? `${rupees(total * POINT_VALUE_INR)} came off your next order`
              : ready
                ? `${total} points: ${rupees(total * POINT_VALUE_INR)} off, ready to use`
                : `${total} points. ${MIN_REDEMPTION_POINTS - total} more and you can use them`}
          </div>
          {ready && (
            <button
              type="button"
              onClick={() => setUsed(!used)}
              className="app-press min-h-[46px] rounded-[10px] bg-[#2a1508] px-5 text-[15px] font-semibold text-white hover:bg-black"
            >
              {used ? "Undo" : "Use the points"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
