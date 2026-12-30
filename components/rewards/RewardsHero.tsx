"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { MIN_REDEMPTION_POINTS, POINTS_PER_RUPEE_SPENT, POINT_VALUE_INR, PROGRAM_NAME } from "@/lib/rewards/constants";
import { rupees, type PassbookPainting } from "@/lib/rewards/content";

const pointsFor = (price: number) => Math.floor(price * POINTS_PER_RUPEE_SPENT);
const cell = "border-b border-[#4a0f1a]/15 align-middle";

// One large canvas, two small ones stacked, one tall: a hung wall, not a grid.
const HANG = [
  "col-span-2 row-span-2 max-lg:col-span-1 max-lg:row-span-1",
  "",
  "lg:col-start-3 lg:row-start-2",
  "lg:col-start-4 lg:row-start-1 lg:row-span-2",
];

/**
 * A lit gallery wall. Tapping a painting enters it as an order in the example
 * passbook below, the same way the real ledger in a customer's account fills.
 */
export default function RewardsHero({ paintings, children }: { paintings: PassbookPainting[]; children: ReactNode }) {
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
  // Ruled blank lines hold the height, so the page doesn't jump as rows fill in.
  const blanks = Math.max(0, paintings.length - rows.length - (used ? 1 : 0));

  return (
    <section className="overflow-hidden bg-white">
      <div className="relative bg-[#2a0a12] pb-36 pt-10 text-white md:pb-44 md:pt-16">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_90%_at_74%_0%,#8c3a2c_0%,#571a22_42%,transparent_78%)]" />
        <div className="relative grid gap-10 px-4 sm:px-6 md:px-12 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:pr-0 xl:pl-[max(48px,calc((100vw-1200px)/2))]">
          <div>
            <h1 className="text-balance font-display text-[38px] leading-[1.05] md:text-[58px]">Buy a painting, earn towards the next one</h1>
            <p className="mt-5 max-w-[440px] text-[17px] leading-[1.6] text-white/85 md:text-[18px]">
              {PROGRAM_NAME} gives you 1 point for every ₹100 you pay. Each point takes {rupees(POINT_VALUE_INR)} off a later order, and points never expire.
            </p>
            {children}
          </div>
          <div>
            <div id="passbook-hint" className="text-[16px] font-semibold text-[#ffd28a]">Tap paintings to see the points add up</div>
            <div
              role="group"
              aria-labelledby="passbook-hint"
              className={`mt-4 grid gap-3 md:gap-4 ${paintings.length === 4 ? "grid-cols-2 lg:h-[420px] lg:grid-cols-[1fr_1fr_1fr_1.05fr] lg:grid-rows-2 lg:-mr-10" : "grid-cols-3 lg:pr-12"}`}
            >
              {paintings.map(({ slug, name, image, price }, index) => {
                const added = bought.includes(slug);
                return (
                  <button
                    key={slug}
                    type="button"
                    aria-pressed={added}
                    aria-label={`${name}, ${rupees(price)}`}
                    onClick={() => toggle(slug)}
                    style={{ animationDelay: `${index * 110}ms` }}
                    className={`rooms-rise app-press group relative overflow-hidden rounded-[4px] bg-[#571a22] outline-offset-4 focus-visible:outline-3 focus-visible:outline-white max-lg:aspect-[5/4] ${
                      paintings.length === 4 ? HANG[index] : "aspect-square"
                    } ${added ? "shadow-[0_0_0_4px_#ffb238,0_24px_40px_-12px_rgba(0,0,0,0.75)]" : "shadow-[0_24px_40px_-12px_rgba(0,0,0,0.75)]"}`}
                  >
                    {image && (
                      <Image
                        src={image}
                        alt=""
                        fill
                        priority={index === 0}
                        sizes={index === 0 ? "(max-width: 1023px) 46vw, 420px" : "(max-width: 1023px) 46vw, 230px"}
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    )}
                    <span className={`absolute bottom-2 left-2 flex items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[14px] font-semibold ${added ? "bg-[#ffb238] text-[#2a0a12]" : "bg-white text-[#2a0a12]"}`}>
                      {added ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" /> : <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />}
                      {pointsFor(price)} points
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="relative -mt-24 px-4 sm:px-6 md:-mt-28 md:px-12">
        <div className="mx-auto max-w-[1200px] overflow-hidden rounded-[16px] bg-white text-[#2a0a12] shadow-[0_30px_70px_-25px_rgba(42,10,18,0.6)] md:grid md:grid-cols-[0.82fr_1fr]">
          <div className="flex flex-col bg-[#ffb238] p-5 sm:p-8">
            <div className="flex items-baseline justify-between gap-4 text-[15px]">
              <span className="font-semibold">{PROGRAM_NAME}</span>
              <span>Example passbook</span>
            </div>
            <div className="mt-5 flex items-baseline gap-3 md:mt-auto md:pt-10">
              <span key={used ? "used" : total} className="rooms-rise font-display text-[76px] leading-[0.9] tabular-nums md:text-[112px]">{used ? 0 : total}</span>
              <span className="text-[18px] font-semibold">points</span>
            </div>
            <div className="mt-4 flex min-h-[48px] flex-wrap items-center justify-between gap-3">
              <div aria-live="polite" className="text-[16px] font-semibold leading-snug">
                {used
                  ? `${rupees(total * POINT_VALUE_INR)} came off your next order`
                  : ready
                    ? `${total} points: ${rupees(total * POINT_VALUE_INR)} off, ready to use`
                    : `${total} points. ${MIN_REDEMPTION_POINTS - total} more and you can use them`}
              </div>
              {ready && (
                <button type="button" onClick={() => setUsed(!used)} className="app-press min-h-[48px] rounded-[10px] bg-[#2a0a12] px-5 text-[15px] font-semibold text-white hover:bg-black">
                  {used ? "Undo" : "Use the points"}
                </button>
              )}
            </div>
          </div>
          <table className="w-full table-fixed text-left text-[15px] tabular-nums">
            <caption className="sr-only">Example orders with the points earned and the running balance</caption>
            <thead className="text-[13px] text-[#6d4a4f]">
              <tr>
                <th scope="col" className={`${cell} h-10 w-[46%] pl-5 font-medium sm:pl-8`}>Order</th>
                <th scope="col" className={`${cell} text-right font-medium`}>Points</th>
                <th scope="col" className={`${cell} pr-5 text-right font-medium sm:pr-8`}>Balance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.slug} className="rewards-entry">
                  <td className={`${cell} h-[54px] pl-5 leading-tight sm:pl-8`}>
                    <span className="block truncate font-medium">{row.name}</span>
                    <span className="text-[13px] text-[#6d4a4f]">{rupees(row.price)}</span>
                  </td>
                  <td className={`${cell} text-right`}>+{row.points}</td>
                  <td className={`${cell} pr-5 text-right font-semibold sm:pr-8`}>{row.balance}</td>
                </tr>
              ))}
              {used && (
                <tr className="rewards-entry bg-[#fff1d6]">
                  <td className={`${cell} h-[54px] pl-5 leading-tight sm:pl-8`}>
                    <span className="block truncate font-medium">Next painting</span>
                    <span className="text-[13px] text-[#6d4a4f]">{rupees(total * POINT_VALUE_INR)} off</span>
                  </td>
                  <td className={`${cell} text-right text-[#a3271d]`}>-{total}</td>
                  <td className={`${cell} pr-5 text-right font-semibold sm:pr-8`}>0</td>
                </tr>
              )}
              {Array.from({ length: blanks }, (_, index) => (
                <tr key={`blank-${index}`} aria-hidden="true" className="max-md:hidden">
                  <td colSpan={3} className={`${cell} h-[54px]`} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
