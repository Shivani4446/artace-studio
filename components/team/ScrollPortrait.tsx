"use client";

import { useRef } from "react";
import { useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { PersonId } from "@/lib/team/content";
import PaintedPortrait from "./PaintedPortrait";

/** Portrait that is painted in as it scrolls up the screen. */
export default function ScrollPortrait({ person, className }: { person: PersonId; className: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.6", "end 0.8"] });
  const offset = useTransform(scrollYProgress, [0, 1], [1, 0]);
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <PaintedPortrait person={person} maskId={`chapter-${person}`} painted offset={still ? undefined : offset} sizes="(max-width: 1023px) 100vw, 50vw" />
    </div>
  );
}
