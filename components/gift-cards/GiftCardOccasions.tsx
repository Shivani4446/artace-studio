"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { GIFT_OCCASIONS, getDesign, type GiftOccasion } from "@/lib/gift-cards/designs";
import { scrollToBuilder, trackGiftCard, useGiftCard } from "./GiftCardProvider";

export default function GiftCardOccasions() {
  const { setDesign, setMessage } = useGiftCard();

  const use = (occasion: GiftOccasion) => {
    setDesign(occasion.design);
    setMessage(occasion.message);
    trackGiftCard("occasion_used", { occasion: occasion.name });
    scrollToBuilder();
  };

  return (
    <section id="occasions" className="px-4 py-14 sm:px-6 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="max-w-[640px] font-display text-[30px] leading-[1.1] md:text-[44px]">
          Gift cards for housewarmings, weddings and festivals
        </h2>
        <p className="mt-4 max-w-[560px] text-[16px] leading-[1.65] text-[#595959] md:text-[17px]">
          Choose the occasion and we&apos;ll start the card for you, with artwork and a message you can edit.
        </p>
        <ul className="mt-9 grid gap-x-10 md:grid-cols-2">
          {GIFT_OCCASIONS.map((occasion, index) => (
            // Slides only: the text stays visible even if the animation never runs.
            <motion.li
              key={occasion.name}
              initial={{ y: 26 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: (index % 2) * 0.08, ease: "easeOut" }}
              className="flex gap-4 border-t border-black/15 py-6 md:gap-5"
            >
              <span className="relative block h-[84px] w-[84px] shrink-0 overflow-hidden rounded-[12px] md:h-[104px] md:w-[104px]">
                <Image src={getDesign(occasion.design).image} alt="" fill sizes="104px" className="object-cover" />
              </span>
              <div>
                <h3 className="font-display text-[20px] leading-tight md:text-[22px]">{occasion.name}</h3>
                <p className="mt-1.5 text-[15px] leading-[1.6] text-[#595959]">{occasion.text}</p>
                <button
                  type="button"
                  onClick={() => use(occasion)}
                  aria-label={`Start a card for ${occasion.name}`}
                  className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold underline underline-offset-4"
                >
                  Start this card
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
