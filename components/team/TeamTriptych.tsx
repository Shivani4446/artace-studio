"use client";

import { useEffect, useState } from "react";
import { PEOPLE, type PersonId } from "@/lib/team/content";
import PaintedPortrait from "./PaintedPortrait";

/** Three pencil portraits on one canvas. Choosing one opens it up and paints it in. */
export default function TeamTriptych() {
  const [active, setActive] = useState<PersonId>("sampadaa");
  const [painted, setPainted] = useState<PersonId[]>([]);
  const left = PEOPLE.length - painted.length;

  useEffect(() => {
    const timer = window.setTimeout(() => setPainted((now) => (now.includes("sampadaa") ? now : [...now, "sampadaa"])), 700);
    return () => window.clearTimeout(timer);
  }, []);

  const open = (id: PersonId) => {
    setActive(id);
    setPainted((now) => (now.includes(id) ? now : [...now, id]));
  };

  return (
    <div data-testid="triptych">
      <div className="flex h-[440px] gap-1.5 sm:h-[540px] md:gap-3 lg:h-[clamp(440px,calc(100svh-400px),640px)]">
        {PEOPLE.map(({ id, name, first, role }) => {
          const on = id === active;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              aria-label={`${name}, ${role}`}
              onClick={() => open(id)}
              onPointerEnter={(event) => event.pointerType === "mouse" && open(id)}
              className={`group relative min-w-0 basis-0 overflow-hidden bg-[#eceef2] transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#2b2c38] motion-reduce:transition-none ${on ? "grow-[4] md:grow-[2.1]" : "grow"}`}
            >
              <PaintedPortrait person={id} maskId={`triptych-${id}`} painted={painted.includes(id)} priority sizes="(max-width: 767px) 70vw, 640px" decorative />
              <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 bg-white p-3 text-left transition-transform duration-500 motion-reduce:transition-none sm:inset-x-auto sm:left-0 sm:px-6 sm:py-4 ${on ? "translate-y-0 delay-300" : "translate-y-full"}`}>
                <span className="block whitespace-nowrap font-display text-[20px] leading-tight sm:text-[23px] md:text-[32px]">{name}</span>
                <span className="mt-0.5 block text-[15px] md:text-[17px]">{role}</span>
              </span>
              <span aria-hidden="true" className={`absolute bottom-3 left-1/2 -translate-x-1/2 bg-white px-1.5 py-2.5 text-[15px] font-semibold transition-opacity duration-300 [writing-mode:vertical-rl] md:bottom-5 md:px-4 md:py-2 md:text-[17px] md:[writing-mode:horizontal-tb] ${on ? "opacity-0" : "opacity-100 delay-300"}`}>{first}</span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-4 text-[16px] text-[#50525f] md:text-[17px]">
        {left > 1 ? "Two are still in pencil. Pick one to paint them in." : left === 1 ? "One more to go." : "That's all three of us."}
      </p>
    </div>
  );
}
