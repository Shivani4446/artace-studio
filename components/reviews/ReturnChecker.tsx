"use client";

import { useState } from "react";
import Link from "next/link";

const QUESTIONS = [
  { id: "size", label: "Size", options: ["Standard size", "Custom or made to order"], blocked: "custom sizes and made-to-order paintings" },
  { id: "frame", label: "Frame", options: ["No frame", "Framed"], blocked: "framed paintings" },
  { id: "place", label: "Delivered to", options: ["India", "Another country"], blocked: "international orders" },
] as const;

const TERMS = [
  ["15 days", "from delivery to ask us for a return"],
  ["As it came", "unused, undamaged and in its original packaging"],
  ["You pay", "the courier cost of sending it back"],
  ["5 to 7 business days", "for the refund, once we've checked the painting"],
];

export default function ReturnChecker() {
  const [picked, setPicked] = useState([0, 0, 0]);
  const reasons = QUESTIONS.filter((_, index) => picked[index] === 1).map(({ blocked }) => blocked);
  const canReturn = reasons.length === 0;

  return (
    <div className="overflow-hidden rounded-[16px] bg-white text-[#0d3b2e] md:grid md:grid-cols-2">
      <div className="space-y-7 p-5 sm:p-8 md:p-10">
        {QUESTIONS.map(({ id, label, options }, index) => (
          <fieldset key={id}>
            <legend className="text-[16px] font-semibold">{label}</legend>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {options.map((option, value) => (
                <label
                  key={option}
                  className="flex min-h-[54px] cursor-pointer items-center justify-center rounded-[10px] border border-[#0d3b2e]/40 px-3 py-2 text-center text-[15px] leading-tight transition-colors hover:border-[#0d3b2e] has-checked:border-[#0d3b2e] has-checked:bg-[#0d3b2e] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#0d3b2e]"
                >
                  <input
                    type="radio"
                    name={`return-${id}`}
                    className="sr-only"
                    checked={picked[index] === value}
                    onChange={() => setPicked((now) => now.map((old, at) => (at === index ? value : old)))}
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <div aria-live="polite" className={`p-5 transition-colors duration-300 sm:p-8 md:p-10 ${canReturn ? "bg-[#cfe9dc]" : "bg-[#ffd3e2]"}`}>
        {canReturn ? (
          <>
            <h3 className="font-display text-[30px] leading-tight md:text-[38px]">Yes, you can return it</h3>
            <dl className="mt-6 space-y-4">
              {TERMS.map(([term, detail]) => (
                <div key={term}>
                  <dt className="text-[17px] font-semibold">{term}</dt>
                  <dd className="text-[16px] leading-[1.5]">{detail}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <>
            <h3 className="font-display text-[30px] leading-tight md:text-[38px]">No, not for a change of mind</h3>
            <p className="mt-5 text-[17px] leading-[1.6]">
              We can&apos;t take back {new Intl.ListFormat("en", { type: "disjunction" }).format(reasons)}. Ask us for more photos before you order, so you&apos;re sure.
            </p>
            <p className="mt-4 text-[17px] leading-[1.6]">If it arrives damaged, or we send the wrong painting, you&apos;re still covered.</p>
            <Link href="/contact-us" className="mt-5 inline-flex min-h-[48px] items-center rounded-[10px] bg-[#0d3b2e] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-[#14533f]">Ask before you order</Link>
          </>
        )}
      </div>
    </div>
  );
}
