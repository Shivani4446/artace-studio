"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { PLANNER_PAINTINGS, VENUES } from "@/lib/exhibition/content";

const MIN = 8;
const MAX = 40;
const PAINTING_HEIGHT = 3; // feet
const GAP = 1.5; // feet between paintings, and at each end

/** Paintings that fit side by side on a wall this long, in feet. */
const hang = (wall: number) => {
  const hung: { image: string; width: number; key: number }[] = [];
  let used = GAP;
  for (let index = 0; ; index += 1) {
    const { image, ratio } = PLANNER_PAINTINGS[index % PLANNER_PAINTINGS.length];
    const width = ratio * PAINTING_HEIGHT;
    if (used + width + GAP > wall) return hung;
    hung.push({ image, width, key: index });
    used += width + GAP;
  }
};

/** Drag the wall longer and paintings hang themselves on it, to scale. */
export default function WallPlanner() {
  const [wall, setWall] = useState(16);
  const [venue, setVenue] = useState<(typeof VENUES)[number]["id"]>("gallery");
  const still = useReducedMotion();
  const paintings = hang(wall);
  const place = VENUES.find(({ id }) => id === venue)!;
  const message = `Hi Artace Studio, I'd like to show your paintings at ${place.message}. My wall is about ${wall} feet long, so roughly ${paintings.length} paintings.`;
  const share = (feet: number) => `${(feet / wall) * 100}%`;

  return (
    <div>
      <div className="-mx-4 overflow-hidden bg-[linear-gradient(#e4e1db,#d3cfc8)] sm:mx-0">
        {/* 9 ft high wall, drawn at the same scale as its length */}
        <div className="relative mx-auto h-[210px] w-full sm:h-[300px] lg:h-[380px]">
          <div role="img" aria-label={`${paintings.length} paintings hung on a ${wall} foot wall`} className="absolute inset-x-0 top-[44%] flex -translate-y-1/2 items-center justify-center" style={{ gap: share(GAP) }}>
            <AnimatePresence mode="popLayout" initial={false}>
              {paintings.map(({ image, width, key }) => (
                <motion.div
                  key={key}
                  layout={!still}
                  initial={still ? false : { opacity: 0, y: -60 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ type: "spring", stiffness: 200, damping: 22 }}
                  className="relative shrink-0"
                  style={{ width: share(width), aspectRatio: width / PAINTING_HEIGHT }}
                >
                  <span className="absolute -inset-x-[30%] -bottom-[35%] -top-[75%] bg-[radial-gradient(ellipse_50%_50%_at_50%_45%,rgba(255,253,245,0.95),transparent)]" />
                  <Image src={image} alt="" fill sizes="(max-width: 767px) 120px, 260px" className="object-cover shadow-[0_10px_16px_-5px_rgba(23,22,26,0.6)]" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[15%] border-t-[6px] border-white bg-[#b9b2a8]" />
        </div>
      </div>

      <div className="mt-8 grid gap-9 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div>
          <label htmlFor="wall-length" className="flex items-baseline justify-between gap-4 text-[17px] font-semibold">
            How long is your wall?
            <output htmlFor="wall-length" className="font-display text-[34px] font-normal md:text-[44px]">{wall} ft</output>
          </label>
          <input id="wall-length" type="range" min={MIN} max={MAX} value={wall} onChange={(event) => setWall(Number(event.target.value))} className="mt-3 h-11 w-full cursor-pointer accent-[#c2182b]" />
          <fieldset className="mt-6">
            <legend className="text-[17px] font-semibold">Where is it?</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {VENUES.map(({ id, label }) => (
                <label key={id} className="flex min-h-[50px] cursor-pointer items-center border border-[#17161a]/40 px-4 text-[16px] transition-colors hover:border-[#17161a] has-checked:border-[#17161a] has-checked:bg-[#17161a] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#17161a]">
                  <input type="radio" name="venue" className="sr-only" checked={venue === id} onChange={() => setVenue(id)} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="lg:border-l lg:border-[#17161a]/20 lg:pl-14">
          <div aria-live="polite" className="font-display text-[30px] leading-[1.15] md:text-[40px]">Room for about {paintings.length} {paintings.length === 1 ? "painting" : "paintings"}</div>
          <p className="mt-3 text-[17px] leading-[1.6] text-[#4b4952]">That&apos;s in one row, each around 3 feet tall, with space to stand back from every one.</p>
          <a href={`https://wa.me/919657609102?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className="app-press mt-6 inline-flex min-h-[56px] items-center justify-center gap-2.5 bg-[#17161a] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#33313a] max-sm:w-full">
            <WhatsAppIcon className="h-5 w-5" />
            Send us this wall
          </a>
        </div>
      </div>
    </div>
  );
}
