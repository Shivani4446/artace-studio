"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { commissionOn, type LadderItem } from "@/lib/affiliates/content";
import { rupees } from "@/lib/rewards/content";

const MAX_BUYERS = 20;
// Height of each picture, as a share of the row. They climb with the price.
const HEIGHTS = [26, 40, 48, 62, 80, 100];

export default function EarningsLadder({ items }: { items: LadderItem[] }) {
  const [picked, setPicked] = useState(2);
  const [buyers, setBuyers] = useState(1);
  const still = useReducedMotion();
  const item = items[picked];
  const each = commissionOn(item.price);
  const step = "app-press flex h-12 w-12 items-center justify-center border border-[#10292c]/50 transition-colors hover:bg-[#10292c] hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#10292c]";

  return (
    <div>
      <div role="radiogroup" aria-label="Choose what your friend buys" className="grid h-[118px] grid-cols-[0.8fr_0.8fr_1.1fr_1fr_1.1fr_1.6fr] items-end gap-1.5 border-b-[3px] border-[#10292c] sm:h-[215px] sm:gap-5 lg:h-[340px] lg:gap-8">
        {items.map(({ slug, name, image, price, ratio }, index) => {
          const on = index === picked;
          return (
            <label key={slug} className="group relative flex h-full cursor-pointer flex-col items-center justify-end">
              <input type="radio" name="ladder" className="peer sr-only" checked={on} onChange={() => setPicked(index)} aria-label={`${name}, ${rupees(price)}`} />
              <motion.span
                initial={still ? false : { y: 60, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: index * 0.08, type: "spring", stiffness: 150, damping: 20 }}
                className="relative flex w-full items-end justify-center"
                style={{ height: `${HEIGHTS[index]}%` }}
              >
                <span
                  className={`relative block max-h-full w-full transition-[box-shadow,filter] duration-300 ${on ? "shadow-[0_0_0_4px_#ff8a1f]" : "brightness-[0.82] group-hover:brightness-100"}`}
                  style={{ aspectRatio: ratio }}
                >
                  <Image src={image} alt="" fill sizes="(max-width: 640px) 24vw, 300px" className="object-cover" />
                </span>
              </motion.span>
              <span aria-hidden="true" className="absolute inset-0 outline-offset-2 peer-focus-visible:outline-3 peer-focus-visible:outline-[#10292c]" />
            </label>
          );
        })}
      </div>

      <div className="mt-8 grid gap-9 md:mt-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <div className="font-display text-[28px] leading-[1.15] md:text-[36px]">{item.name}</div>
          <div className="mt-2 text-[17px]">{item.from ? "From " : ""}{rupees(item.price)} in our shop. <Link href={`/shop/${item.slug}`} className="font-semibold underline underline-offset-4">See it</Link></div>
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#10292c]/25 pt-6">
            <span id="buyers-label" className="text-[17px] font-semibold">How many people buy it?</span>
            <span role="group" aria-labelledby="buyers-label" className="flex items-center">
              <button type="button" aria-label="One fewer" disabled={buyers === 1} onClick={() => setBuyers(buyers - 1)} className={step}><Minus className="h-5 w-5" aria-hidden="true" /></button>
              <output className="w-14 text-center font-display text-[30px]">{buyers}</output>
              <button type="button" aria-label="One more" disabled={buyers === MAX_BUYERS} onClick={() => setBuyers(buyers + 1)} className={step}><Plus className="h-5 w-5" aria-hidden="true" /></button>
            </span>
          </div>
        </div>
        <div aria-live="polite" data-testid="earnings">
          <div className="text-[17px] font-semibold">You earn</div>
          <motion.div key={each * buyers} initial={still ? false : { opacity: 0.2, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="font-display text-[76px] leading-[1.05] tracking-[-0.02em] tabular-nums sm:text-[110px] lg:text-[132px]">
            {rupees(each * buyers)}
          </motion.div>
          <p className="mt-3 max-w-[500px] text-[16px] leading-[1.6]">{buyers > 1 ? `${rupees(each)} each time. ` : ""}This is a sum, not a promise: it depends on who buys. If they use a discount code, you earn 10% of the lower price.</p>
        </div>
      </div>
    </div>
  );
}
