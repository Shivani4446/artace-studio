"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Clipping } from "@/lib/exhibition/content";

/** A newspaper page that lands on the desk, then has our painting ringed in red pen. */
export default function PressClipping({ clipping, tilt }: { clipping: Clipping; tilt: number }) {
  const still = useReducedMotion();
  const { paper, image, width, height, alt, mark, painting, headline, summary } = clipping;
  const cx = (mark.x + mark.w / 2) * width;
  const cy = (mark.y + mark.h / 2) * height;
  const rx = (mark.w * width) / 2 + width * 0.03;
  const ry = (mark.h * height) / 2 + width * 0.03;
  // A hand-drawn loop: slightly off-round, and the ends overshoot.
  const ring = `M${cx - rx * 0.3} ${cy - ry * 1.02} C${cx + rx * 1.05} ${cy - ry * 1.2} ${cx + rx * 1.22} ${cy + ry * 0.95} ${cx + rx * 0.1} ${cy + ry * 1.04} C${cx - rx * 1.15} ${cy + ry * 1.12} ${cx - rx * 1.25} ${cy - ry * 0.9} ${cx + rx * 0.35} ${cy - ry * 1.1}`;

  return (
    <article>
      <motion.div
        className="relative shadow-[0_34px_50px_-26px_rgba(23,22,26,0.7)]"
        initial={still ? false : { opacity: 0, y: -50, rotate: tilt * 4 }}
        whileInView={{ opacity: 1, y: 0, rotate: tilt }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ type: "spring", stiffness: 110, damping: 15 }}
      >
        <Image src={image} alt={alt} width={width} height={height} sizes="(max-width: 1023px) 92vw, 620px" className="h-auto w-full" />
        <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <motion.path
            d={ring}
            fill="none"
            stroke="#d3142c"
            strokeWidth={width * 0.009}
            strokeLinecap="round"
            initial={still ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.1, delay: 0.7, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>
      <div className="mt-9">
        <div className="text-[16px] font-semibold">{paper}</div>
        <h3 className="mt-2 text-balance font-display text-[28px] leading-[1.14] md:text-[36px]">&ldquo;{headline}&rdquo;</h3>
        <p className="mt-3 max-w-[540px] text-[17px] leading-[1.65]">{summary}</p>
        <Link href={painting.href} className="mt-2 inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold text-[#a80f22] underline underline-offset-4">
          See {painting.name}, the one we ringed
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
