"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import { PHOTO, WALL_PAINTINGS } from "@/lib/exhibition/content";

type Props = { prices: Record<string, { price: number | null; from: boolean }> };

// Centre and size of our four canvases in the photo.
const FOCUS = { x: 1079, y: 232, width: 282, height: 285 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Camera position for a stage of w × h, at `walk` 0 (the whole room) to 1 (our paintings). */
const camera = (w: number, h: number, walk: number) => {
  const wide = w >= 1024;
  const startScale = Math.max(w / PHOTO.width, h / PHOTO.height);
  const half = w / 2 / startScale;
  const startX = clamp(wide ? 640 : 560, half, PHOTO.width - half);
  const endScale = wide ? Math.min((h * 0.8) / FOCUS.height, (w * 0.5) / FOCUS.width) : Math.min((w * 0.92) / FOCUS.width, (h * 0.5) / FOCUS.height);
  const endX = Math.max(w * (wide ? 0.7 : 0.5), w - (PHOTO.width - FOCUS.x) * endScale);
  const endY = wide ? h / 2 : (FOCUS.height * endScale) / 2 + h * 0.05;
  const scale = mix(startScale, endScale, walk);
  return {
    scale,
    x: mix(w / 2, endX, walk) - mix(startX, FOCUS.x, walk) * scale,
    y: mix(h / 2, endY, walk) - mix(PHOTO.height / 2, FOCUS.y, walk) * scale,
  };
};

/** Scrolling walks the visitor from the whole gallery up to our four paintings. */
export default function GalleryWalk({ prices }: Props) {
  const { formatPrice } = useCurrency();
  const still = useReducedMotion() ?? false;
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1440, h: 760 });
  const [arrived, setArrived] = useState(false);
  const [picked, setPicked] = useState(0);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setSize({ w: node.clientWidth, h: node.clientHeight }));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const progress = useTransform(scrollYProgress, (value) => (still ? 1 : value));
  const walk = useTransform(progress, (value) => ease(clamp((value - 0.06) / 0.6, 0, 1)));
  const x = useTransform(walk, (value) => camera(size.w, size.h, value).x);
  const y = useTransform(walk, (value) => camera(size.w, size.h, value).y);
  const scale = useTransform(walk, (value) => camera(size.w, size.h, value).scale);
  const dim = useTransform(progress, [0.45, 0.68], [0, 0.78]);
  const crisp = useTransform(progress, [0.4, 0.58], [0, 1]);
  const intro = useTransform(progress, [0.04, 0.2], [1, 0]);

  useMotionValueEvent(progress, "change", (value) => setArrived(value > 0.66));
  const open = arrived || still;
  const painting = WALL_PAINTINGS[picked];
  const price = prices[painting.slug];

  const introText = (
    <>
      <h1 className="max-w-[900px] text-balance font-display text-[38px] leading-[1.04] md:text-[76px]">Our paintings at the Trishakti art exhibition, Rajkot</h1>
      <p className="mt-4 text-[18px] leading-[1.5] text-white/90 md:text-[21px]">6:01 pm, 3 April 2026. The doors had been open for an hour.</p>
    </>
  );

  return (
    <>
      {still && <div className="bg-[#17161a] px-4 py-12 text-white sm:px-6 md:px-12">{introText}</div>}
      <section ref={section} data-testid="gallery-walk" className={`relative bg-[#17161a] text-white ${still ? "" : "h-[270svh]"}`}>
        <div ref={stage} className="sticky top-0 h-[100svh] min-h-[620px] overflow-hidden md:top-[var(--app-header-h,139px)] md:h-[calc(100svh-var(--app-header-h,139px))] md:min-h-0">
          <motion.div className="exhibition-lights absolute left-0 top-0 origin-top-left" style={{ width: PHOTO.width, height: PHOTO.height, x, y, scale }}>
            <Image src={PHOTO.src} alt="Three visitors in front of the exhibition wall, with four Artace Studio canvases on the right" width={PHOTO.width} height={PHOTO.height} priority sizes="(max-width: 767px) 220vw, 130vw" className="h-full w-full max-w-none" />
            <motion.div aria-hidden="true" className="absolute inset-0 bg-[#17161a]" style={{ opacity: dim }} />
            {WALL_PAINTINGS.map(({ id, name, image, box: [left, top, width, height], tilt }, index) => {
              const on = index === picked;
              return (
                <motion.button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  aria-label={name}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setPicked(index)}
                  className={`absolute ${open ? "" : "pointer-events-none"}`}
                  style={{ left, top, width, height, rotate: tilt, opacity: crisp }}
                >
                  <span className={`absolute inset-0 transition-[scale,box-shadow] duration-500 motion-reduce:transition-none ${open && on ? "z-10 scale-[1.045] shadow-[0_0_0_2px_#fff,0_14px_26px_rgba(0,0,0,0.7)]" : "shadow-[0_6px_12px_rgba(0,0,0,0.5)]"}`}>
                    <Image src={image} alt="" fill sizes="(max-width: 767px) 45vw, 360px" className={`object-cover transition-[filter] duration-500 motion-reduce:transition-none ${open && !on ? "brightness-[0.62] hover:brightness-90" : ""}`} />
                  </span>
                </motion.button>
              );
            })}
          </motion.div>

          {!still && (
            <motion.div style={{ opacity: intro }} className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgba(23,22,26,0.86)_38%,#17161a)] px-4 pb-[184px] pt-32 sm:px-6 md:px-12 lg:pb-12 lg:pt-36">
              <div className="mx-auto max-w-[1376px]">
                {introText}
                <p className="mt-6 inline-flex items-center gap-2.5 text-[16px] font-semibold md:text-[17px]">
                  <ArrowDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" aria-hidden="true" />
                  Scroll to walk up to our wall
                </p>
              </div>
            </motion.div>
          )}

          <div
            inert={!open}
            className={`absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,#17161a_14%)] px-4 pb-[88px] pt-14 transition-[opacity,transform] duration-700 motion-reduce:transition-none sm:px-6 md:px-12 lg:inset-y-0 lg:right-auto lg:flex lg:w-[42%] lg:flex-col lg:justify-center lg:bg-none lg:py-0 ${open ? "opacity-100" : "translate-y-8 opacity-0"}`}
          >
            <h2 className="font-display text-[27px] leading-[1.1] md:text-[44px] lg:text-[56px]">These four are ours</h2>
            <p className="mt-2 max-w-[420px] text-[16px] leading-[1.55] text-white/85 md:mt-4 md:text-[18px]">
              All signed by <Link href="/artists/vekkas-m" className="font-semibold text-white underline underline-offset-4">Vekkas M</Link>. Pick one to take a closer look.
            </p>
            <div aria-live="polite" className="mt-4 max-w-[440px] bg-white p-4 text-[#17161a] md:mt-8 md:p-6">
              <h3 className="font-display text-[22px] leading-tight md:text-[28px]">{painting.name}</h3>
              <p className="mt-1.5 text-[15px] leading-[1.5] md:text-[16px]">{painting.note}</p>
              <div className="mt-3 flex items-center justify-between gap-4 md:mt-5">
                <span className="text-[17px] font-semibold">{price?.price ? `${price.from ? "From " : ""}${formatPrice(price.price)}` : ""}</span>
                <Link href={`/shop/${painting.slug}`} className="app-press inline-flex min-h-[48px] items-center gap-2 bg-[#c2182b] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-[#a01122]">
                  View painting
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
