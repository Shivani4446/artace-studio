"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

const STEPS = [
  {
    when: "Today",
    title: "You send a photo and pay 10%",
    text: "Pick your portrait type and size, add up to 3 photos, and place the deposit. It takes a few minutes.",
  },
  {
    when: "Within 24-48 hours",
    title: "We review your photo and get in touch",
    text: "Our team confirms the final price and delivery date, and notes any changes you want to the pose, background or framing.",
  },
  {
    when: "Before any paint",
    title: "You approve the concept",
    text: "Not convinced? Tell us at this point and we refund your deposit in full.",
  },
  {
    when: "About 4-5 days",
    title: "Your artist paints it by hand",
    text: "We share progress with you at each stage, so there are no surprises at the end.",
  },
  {
    when: "About 5-7 days in India",
    title: "It arrives at your door",
    text: "Protected packaging, free delivery in India, and a Certificate of Authenticity with your portrait.",
  },
];

export default function PortraitProcess() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.7", "end 0.6"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="px-4 py-14 sm:px-6 md:px-12 md:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-40 lg:self-start">
          <h2 className="font-display text-[30px] leading-[1.1] text-[#1f1f1f] md:text-[44px]">
            From your phone to your wall
          </h2>
          <p className="mt-4 max-w-[420px] text-[16px] leading-[1.65] text-[#595959] md:text-[17px]">
            You see and approve the concept before your artist starts painting.
          </p>
        </div>

        <ol ref={listRef} className="relative">
          <span aria-hidden="true" className="absolute bottom-6 left-[7px] top-3 w-[3px] rounded-full bg-[#1f1f1f]/10" />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: reduceMotion ? 1 : scaleY }}
            className="absolute bottom-6 left-[7px] top-3 w-[3px] origin-top rounded-full bg-[#c2673d]"
          />
          {STEPS.map(({ when, title, text }) => (
            <li key={title} className="relative pb-10 pl-11 last:pb-0">
              <span
                aria-hidden="true"
                className="absolute left-0 top-1.5 h-[17px] w-[17px] rounded-full border-[4px] border-[#c2673d] bg-[#f4f2ee]"
              />
              <p className="text-[14px] font-medium text-[#a04e29]">{when}</p>
              <h3 className="mt-1 font-display text-[21px] leading-tight text-[#1f1f1f] md:text-[25px]">{title}</h3>
              <p className="mt-2 max-w-[520px] text-[15px] leading-[1.65] text-[#595959] md:text-[16px]">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
