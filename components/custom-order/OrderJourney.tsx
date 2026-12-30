"use client";

import { useRef } from "react";
import { motion, useScroll } from "framer-motion";

const STEPS = [
  { when: "Within 24 hours", title: "We reply with questions and a quote", text: "We go through your idea, size and references, then confirm the price. You haven't paid anything yet." },
  { when: "After you order", title: "You see the concept first", text: "You approve the first sketch or concept before the artist starts painting. This is the time to change your mind about anything." },
  { when: "About 4-5 days", title: "Your artist paints it by hand", text: "We share progress at each stage. Very large or detailed pieces can take longer, and we'll tell you before you order." },
  { when: "About 5-7 days in India", title: "It arrives, ready for your wall", text: "Rolled in a protective tube, or framed and boxed with bubble wrap. Delivery in India is free, and your Certificate of Authenticity comes with it." },
];

export default function OrderJourney() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.75", "end 0.6"] });
  return (
    <section className="bg-[#17324d] px-4 py-14 text-white sm:px-6 md:px-12 md:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <h2 className="font-display text-[30px] leading-[1.1] md:text-[46px]">How a custom painting gets made</h2>
          <p className="mt-4 max-w-[420px] text-[16px] leading-[1.65] text-white/80 md:text-[17px]">
            Allow about two weeks from approving your concept to hanging it in India.
          </p>
        </div>
        <ol ref={listRef} className="relative">
          <span aria-hidden="true" className="absolute bottom-6 left-[7px] top-3 w-[3px] rounded-full bg-white/15" />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: scrollYProgress }}
            className="absolute bottom-6 left-[7px] top-3 w-[3px] origin-top rounded-full bg-[#f0a04b] motion-reduce:!transform-none"
          />
          {STEPS.map(({ when, title, text }) => (
            <li key={title} className="relative pb-10 pl-11 last:pb-0">
              <span aria-hidden="true" className="absolute left-0 top-1.5 h-[17px] w-[17px] rounded-full border-[4px] border-[#f0a04b] bg-[#17324d]" />
              <span className="text-[14px] font-medium text-[#f5b878]">{when}</span>
              <h3 className="mt-1 font-display text-[21px] leading-tight md:text-[25px]">{title}</h3>
              <p className="mt-2 max-w-[520px] text-[15px] leading-[1.65] text-white/80 md:text-[16px]">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
