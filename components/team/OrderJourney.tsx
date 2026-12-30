"use client";

import { useState } from "react";
import { JOURNEY, PEOPLE } from "@/lib/team/content";
import PaintedPortrait from "./PaintedPortrait";

/** Which of the three is looking after a customer at each step. */
export default function OrderJourney() {
  const [step, setStep] = useState(0);
  const { who } = JOURNEY[step];

  return (
    <div className="lg:grid lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20">
      <div aria-hidden="true" className="sticky top-[95px] z-10 -mx-4 grid grid-cols-3 gap-1.5 bg-white px-4 py-3 sm:mx-0 sm:px-0 lg:static lg:order-2 lg:gap-3 lg:p-0">
        {PEOPLE.map(({ id, first }) => {
          const on = id === who;
          return (
            <div key={id} className={`transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${on ? "lg:-translate-y-6" : ""}`}>
              <div className="relative h-[124px] overflow-hidden bg-[#eceef2] sm:h-[220px] lg:h-[430px]">
                <PaintedPortrait person={id} maskId={`journey-${id}`} painted={on} sizes="(max-width: 1023px) 33vw, 230px" decorative />
              </div>
              <div className={`mt-2 text-[15px] transition-colors lg:text-[18px] ${on ? "font-semibold" : "text-[#656775]"}`}>{first}</div>
            </div>
          );
        })}
      </div>

      <ol className="mt-4 lg:mt-0">
        {JOURNEY.map(({ title, text }, index) => {
          const on = index === step;
          return (
            <li key={title} className="border-b border-[#2b2c38]/20 first:border-t">
              <button type="button" aria-expanded={on} onClick={() => setStep(index)} className={`flex min-h-[72px] w-full items-center py-4 text-left font-display text-[26px] leading-tight transition-colors md:text-[36px] ${on ? "" : "text-[#656775] hover:text-[#2b2c38]"}`}>
                {title}
              </button>
              <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden" inert={!on}>
                  <p className="max-w-[500px] pb-6 text-[17px] leading-[1.65] md:text-[18px]">{text}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
