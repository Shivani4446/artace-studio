"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { formatInr, type GiftPicks } from "@/lib/gift-cards/designs";
import type { RoomProductCard } from "@/lib/rooms";
import { scrollToBuilder, trackGiftCard, useGiftCard } from "./GiftCardProvider";

type Props = { picks: Array<GiftPicks & { products: RoomProductCard[] }> };

export default function GiftCardPicks({ picks }: Props) {
  const { amount, setAmount } = useGiftCard();
  const current = picks.find((item) => item.amount === amount) ?? picks[0];

  return (
    <section id="what-it-buys" className="bg-[#eadfce] px-4 py-14 sm:px-6 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="font-display text-[30px] leading-[1.1] md:text-[44px]">What will they be able to buy?</h2>
        <div role="group" aria-label="Gift card amount" className="mt-6 flex flex-wrap gap-2">
          {picks.map((item) => (
            <button
              key={item.amount}
              type="button"
              aria-pressed={item.amount === current.amount}
              onClick={() => {
                setAmount(item.amount);
                trackGiftCard("amount_explored", { amount: item.amount });
              }}
              className={`app-press min-h-[46px] rounded-full border px-5 text-[15px] font-semibold tabular-nums transition-colors ${
                item.amount === current.amount
                  ? "border-[#1f1f1f] bg-[#1f1f1f] text-white"
                  : "border-black/20 bg-white hover:border-black/50"
              }`}
            >
              {formatInr(item.amount)}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.amount}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <p className="mt-5 max-w-[560px] text-[16px] leading-[1.65] text-[#594d42] md:text-[17px]">{current.summary}</p>
            {current.products.length > 0 && (
              <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4 lg:gap-x-5">
                {current.products.map((product) => (
                  <li key={product.id}>
                    <Link href={`/shop/${product.slug}`} className="group block">
                      <span className="relative block aspect-square overflow-hidden rounded-[14px] bg-[#f6efe4]">
                        <Image
                          src={product.image}
                          alt={product.imageAlt}
                          fill
                          sizes="(max-width: 1023px) 46vw, 285px"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      </span>
                      <span className="mt-3 line-clamp-2 block font-display text-[16px] leading-snug md:text-[18px]">{product.name}</span>
                      {product.price !== null && (
                        <span className="mt-1 block text-[14px] text-[#594d42]">
                          {product.hasOptions && "From "}
                          {formatInr(product.price)}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="button"
            onClick={scrollToBuilder}
            className="app-press inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[12px] bg-[#1a1a1a] px-6 text-[16px] font-medium text-white transition-colors hover:bg-black max-sm:w-full"
          >
            Make a {formatInr(current.amount)} card
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
          <p className="max-w-[440px] text-[14px] leading-relaxed text-[#594d42]">
            If they find something that costs more, they pay only the difference.
          </p>
        </div>
      </div>
    </section>
  );
}
