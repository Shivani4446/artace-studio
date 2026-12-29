"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VASTU_GUIDES, type VastuDirection } from "@/lib/vastu";

type Props = {
  title: string;
  intro: string;
  initialDirection: VastuDirection;
  /** Room-specific advice, shown while its direction is selected. */
  roomNote?: string;
};

export default function VastuCompass({ title, intro, initialDirection, roomNote }: Props) {
  const [selected, setSelected] = useState<VastuDirection>(initialDirection);
  const index = VASTU_GUIDES.findIndex((guide) => guide.id === selected);
  const guide = VASTU_GUIDES[index];
  // Kept as a running angle so the needle always takes the short way round.
  const [angle, setAngle] = useState(index * 45);

  const select = (nextIndex: number) => {
    setSelected(VASTU_GUIDES[nextIndex].id);
    setAngle((current) => {
      const delta = (((nextIndex * 45 - current) % 360) + 540) % 360 - 180;
      return current + delta;
    });
  };

  return (
    <section className="bg-[#2a211b] py-16 text-[#f6efe4] md:py-24">
      <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 md:px-12 lg:grid-cols-[1fr_minmax(0,440px)_1fr] lg:gap-14">
        <div>
          <h2 className="font-display text-[32px] leading-[1.1] md:text-[46px]">{title}</h2>
          <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-[#f6efe4]/80">{intro}</p>
        </div>

        <div role="group" aria-label="Wall direction" className="relative mx-auto aspect-square w-full max-w-[400px]">
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <circle cx="100" cy="100" r="99" fill="none" stroke="#d9a856" strokeOpacity="0.3" strokeWidth="0.7" />
            <circle cx="100" cy="100" r="58" fill="none" stroke="#d9a856" strokeOpacity="0.45" strokeWidth="0.7" />
            {Array.from({ length: 72 }, (_, tick) => (
              <line
                key={tick}
                x1="100"
                y1="44"
                x2="100"
                y2={tick % 9 === 0 ? 51 : 47}
                stroke="#d9a856"
                strokeOpacity="0.6"
                strokeWidth="0.7"
                transform={`rotate(${tick * 5} 100 100)`}
              />
            ))}
            <g className="rooms-needle" style={{ transform: `rotate(${angle}deg)` }}>
              <path d="M100 52 L107 100 L93 100 Z" fill="#d9a856" />
              <path d="M100 148 L107 100 L93 100 Z" fill="#f6efe4" fillOpacity="0.3" />
            </g>
            <circle cx="100" cy="100" r="4" fill="#2a211b" stroke="#d9a856" strokeWidth="1.5" />
          </svg>
          {VASTU_GUIDES.map((item, itemIndex) => {
            const radians = (itemIndex * 45 * Math.PI) / 180;
            const active = item.id === selected;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                aria-label={item.label}
                onClick={() => select(itemIndex)}
                style={{
                  left: `${(50 + 39.5 * Math.sin(radians)).toFixed(2)}%`,
                  top: `${(50 - 39.5 * Math.cos(radians)).toFixed(2)}%`,
                }}
                className={`absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[15px] font-semibold transition-colors md:h-14 md:w-14 ${
                  active ? "bg-[#d9a856] text-[#2a211b]" : "bg-[#3b3028] text-[#f6efe4] hover:bg-[#4d3f34]"
                }`}
              >
                {item.short}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="min-h-[250px]">
          <h3 className="font-display text-[28px] leading-tight text-[#e8bd74] md:text-[34px]">{guide.label} wall</h3>
          <p className="mt-1 text-[15px] text-[#f6efe4]/75">{guide.element}</p>
          <p className="mt-4 text-[16px] leading-[1.7]">
            {roomNote && selected === initialDirection ? roomNote : guide.text}
          </p>
          <p className="mt-3 text-[15px] leading-[1.6] text-[#f6efe4]/80">Often chosen: {guide.subjects}</p>
          <Link
            href={guide.link.href}
            className="group mt-5 inline-flex min-h-11 items-center gap-2 text-[16px] font-medium text-[#e8bd74]"
          >
            {guide.link.label}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-[1440px] px-6 text-[14px] text-[#f6efe4]/65 md:px-12">
        Vastu is a tradition, and practice varies between families. Treat this as a starting point, not a rule.
      </p>
    </section>
  );
}
