"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";

export type WallPainting = { slug: string; name: string; image: string; ratio: number };

// Sizes and heights vary the way a real hang does. Heights are in vmin-free px.
const HANG = [
  { height: 430, drop: 0 },
  { height: 300, drop: 90 },
  { height: 390, drop: 20 },
  { height: 330, drop: 70 },
  { height: 410, drop: 10 },
];

/**
 * A long wall of real paintings. On larger screens scrolling down walks the
 * visitor along it; on phones, and with reduced motion, it's swiped sideways.
 */
export default function PaintingWall({ paintings }: { paintings: WallPainting[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [travel, setTravel] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0.12, 0.88], [0, -travel]);

  useEffect(() => {
    const walks = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const measure = () => {
      const list = listRef.current;
      setTravel(walks.matches && list ? Math.max(0, list.scrollWidth - window.innerWidth) : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div ref={sectionRef} className={travel ? "overflow-hidden" : "overflow-x-auto [scrollbar-width:none]"}>
      <motion.ul ref={listRef} style={{ x }} className="flex w-max items-start gap-7 px-4 pb-6 [--k:0.66] sm:px-6 md:gap-12 md:px-12 lg:[--k:1]">
        {paintings.map(({ slug, name, image, ratio }, index) => {
          const { height, drop } = HANG[index % HANG.length];
          return (
            <li key={slug} style={{ marginTop: `calc(${drop}px * var(--k))` }}>
              <Link href={`/shop/${slug}`} className="group block outline-offset-8 focus-visible:outline-2 focus-visible:outline-white">
                <span
                  className="relative block overflow-hidden rounded-[2px] bg-[#16286b] shadow-[0_26px_40px_-14px_rgba(5,10,40,0.8)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
                  style={{ height: `calc(${height}px * var(--k))`, width: `calc(${Math.round(height * ratio)}px * var(--k))` }}
                >
                  <Image src={image} alt={`${name} painting`} fill sizes={`${Math.round(height * ratio)}px`} className="object-cover" />
                </span>
                <span className="mt-4 block text-[15px] text-white/85 underline-offset-4 group-hover:text-white group-hover:underline">{name}</span>
              </Link>
            </li>
          );
        })}
      </motion.ul>
    </div>
  );
}
