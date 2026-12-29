"use client";

import { type PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowDown, Check } from "lucide-react";
import { GIFT_DESIGNS } from "@/lib/gift-cards/designs";
import GiftCardFace from "./GiftCardFace";
import { scrollToBuilder, useGiftCard } from "./GiftCardProvider";

const spring = { stiffness: 140, damping: 18 };

export default function GiftCardHero() {
  const { amount, design, setDesign } = useGiftCard();
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), spring);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [9, -9]), spring);

  const index = GIFT_DESIGNS.findIndex((item) => item.id === design);
  const behind = [1, 2].map((step) => GIFT_DESIGNS[(index + step) % GIFT_DESIGNS.length]);

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - box.left) / box.width - 0.5);
    y.set((event.clientY - box.top) / box.height - 0.5);
  };
  const rest = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section id="gift-hero" className="overflow-hidden bg-[#123a36] text-[#fbf6ec]">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 py-12 sm:px-6 md:px-12 md:py-20 lg:grid-cols-2 lg:gap-16 xl:px-0">
        <div>
          <h1 className="rooms-rise max-w-[560px] font-display text-[36px] leading-[1.1] md:text-[54px]">
            Art gift cards for people who like to choose their own
          </h1>
          <p className="rooms-rise mt-5 max-w-[500px] text-[17px] leading-[1.6] text-[#fbf6ec]/85 [animation-delay:90ms] md:text-[19px]">
            Pick an amount, add a message, and share it on WhatsApp in minutes. They pick the painting.
          </p>
          <button
            type="button"
            onClick={scrollToBuilder}
            className="app-press mt-7 inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-[#eab658] px-7 text-[16px] font-semibold text-[#1d1608] transition-colors hover:bg-[#f2c670] max-sm:w-full"
          >
            Make a gift card
            <ArrowDown className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
          <ul className="mt-7 flex flex-col gap-2.5 text-[15px] text-[#fbf6ec]/85">
            {[
              "From ₹1,000 to ₹10,000",
              "Never expires, and any unused balance stays on the card",
              "The code comes by email as soon as you pay",
            ].map((text) => (
              <li key={text} className="flex items-start gap-2.5">
                <Check className="mt-[3px] h-4 w-4 shrink-0 text-[#eab658]" strokeWidth={2.5} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto w-full max-w-[520px] px-3 pt-10 lg:pt-6">
          <div className="relative [perspective:1100px]" onPointerMove={tilt} onPointerLeave={rest}>
            {[...behind].reverse().map((item, order) => (
              <motion.div
                key={item.id}
                aria-hidden="true"
                className="absolute inset-0"
                initial={{ rotate: 0, y: 0 }}
                animate={{ rotate: order === 0 ? 9 : -6, y: order === 0 ? -30 : -18 }}
                transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.25 }}
              >
                <GiftCardFace design={item.id} amount={amount} />
              </motion.div>
            ))}
            <motion.div className="relative" style={{ rotateX, rotateY }}>
              <GiftCardFace design={design} amount={amount} priority />
            </motion.div>
          </div>
          <div role="group" aria-label="Card artwork" className="mt-7 flex justify-center gap-1.5">
            {GIFT_DESIGNS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show the ${item.name} card`}
                aria-pressed={item.id === design}
                onClick={() => setDesign(item.id)}
                className="flex h-11 w-11 items-center justify-center"
              >
                <span
                  className={`h-7 w-7 rounded-full border-2 bg-cover transition-[border-color,transform] ${
                    item.id === design ? "scale-110 border-[#eab658]" : "border-[#fbf6ec]/35 hover:border-[#fbf6ec]"
                  }`}
                  style={{ backgroundImage: `url(${item.image})` }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
