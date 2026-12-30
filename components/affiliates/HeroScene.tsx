"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Pause, Play, RotateCcw } from "lucide-react";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "framer-motion";
import { commissionOn } from "@/lib/affiliates/content";
import { rupees } from "@/lib/rewards/content";

export type HeroSale = { slug: string; name: string; image: string; question: string; thanks: string; price: number };

// How long each moment stays: the question, your reply, them typing, then the sale.
const HOLD = [1700, 1500, 1100, 3600];
const SOLD = HOLD.length - 1;

// The canvas inside the gold frame, as a share of room.webp (1536 x 1024).
const CANVAS = { left: "35.35%", top: "5.2%", width: "29.1%", height: "43.4%" };

function Rupees({ value, still }: { value: number; still: boolean }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const controls = animate(from.current, value, {
      duration: still ? 0 : 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        from.current = latest;
        setShown(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [value, still]);
  return <>{rupees(shown)}</>;
}

/**
 * One room, three friends. Each asks about the painting on the wall, gets the link
 * and buys; then the next painting goes up and the total grows. Plays once.
 */
export default function HeroScene({ sales, children }: { sales: HeroSale[]; children: ReactNode }) {
  const [sale, setSale] = useState(0);
  const [stage, setStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useReducedMotion() ?? false;
  const scene = useRef<HTMLElement>(null);
  const seen = useInView(scene, { amount: 0.25 });

  const last = sales.length - 1;
  const done = sale === last && stage === SOLD;
  const playing = seen && !paused && !still && !done;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stage < SOLD) return setStage(stage + 1);
      setSale(sale + 1);
      setStage(0);
    }, HOLD[stage]);
    return () => window.clearTimeout(timer);
  }, [playing, sale, stage]);

  // With reduced motion nothing plays: it opens on the finished story.
  useEffect(() => {
    if (!still) return;
    setSale(last);
    setStage(SOLD);
  }, [still, last]);

  const restart = () => {
    setSale(0);
    setStage(0);
    setPaused(false);
  };

  const current = sales[sale];
  const sold = sale + (stage === SOLD ? 1 : 0);
  const total = sales.slice(0, sold).reduce((sum, { price }) => sum + commissionOn(price), 0);

  const pop = {
    initial: { opacity: 0, y: still ? 0 : 18, scale: still ? 1 : 0.94 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { type: "spring" as const, stiffness: 260, damping: 26 },
  };
  const them = "self-start rounded-[20px] rounded-bl-[5px] bg-white px-4 py-2.5 shadow-[0_10px_30px_-10px_rgba(16,41,44,0.55)]";
  const control = done ? { label: "Play again", Icon: RotateCcw, act: restart } : paused ? { label: "Play", Icon: Play, act: () => setPaused(false) } : { label: "Pause", Icon: Pause, act: () => setPaused(true) };

  return (
    <section ref={scene} className="affiliates-hero relative overflow-hidden bg-[#0c4a51] text-white">
      <div className="relative z-10 px-4 pt-9 sm:px-6 md:px-12 md:pt-14 lg:flex lg:h-full lg:w-[40%] lg:flex-col lg:justify-center lg:py-6 lg:pr-0 xl:pl-[max(48px,calc((100vw-1280px)/2))]">{children}</div>

      <div className="affiliates-room relative">
        <Image src="/affiliates/room.webp" alt="A sunny living room with a large painting above the sofa" fill priority sizes="(max-width: 1023px) 150vw, 82vw" className="object-cover" />
        <div className="absolute overflow-hidden" style={CANVAS}>
          <AnimatePresence initial={false}>
            <motion.div key={current.slug} className="absolute inset-0" initial={{ clipPath: still ? "inset(0 0 0 0)" : "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} exit={{ opacity: 0.99 }} transition={{ duration: still ? 0 : 1.1, ease: [0.65, 0, 0.35, 1] }}>
              <Image src={current.image} alt={current.name} fill priority={sale === 0} sizes="(max-width: 1023px) 44vw, 24vw" className="object-cover" />
              {/* The room's lamp is above the frame, so the canvas is lit from the top. */}
              <span className="absolute inset-0 bg-[linear-gradient(rgba(255,226,178,0.14),rgba(40,20,5,0.16))]" />
            </motion.div>
          </AnimatePresence>
        </div>
        {/* Fetch the next paintings early, so each is ready before its turn. */}
        <div aria-hidden="true" className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
          {sales.slice(1).map(({ slug, image }) => <span key={slug} className="absolute h-px w-px"><Image src={image} alt="" fill loading="eager" sizes="(max-width: 1023px) 44vw, 24vw" /></span>)}
        </div>
      </div>

      <div data-testid="hero-chat" className="affiliates-thread relative z-10 text-[16px] leading-[1.35] text-[#10292c]">
        <div className="flex items-center gap-4 rounded-[20px] bg-[#0c4a51] py-3 pl-5 pr-3 text-white shadow-[0_18px_40px_-14px_rgba(16,41,44,0.8)]">
          <div className="min-w-0 flex-1">
            <div className="font-display text-[34px] leading-none text-[#ffb066] tabular-nums lg:text-[38px]"><Rupees value={total} still={still} /></div>
            <div className="mt-1.5 text-[14px]">{sold === 0 ? "earned so far" : `earned from ${sold} ${sold === 1 ? "friend" : "friends"}`}</div>
          </div>
          <button type="button" onClick={control.act} aria-label={control.label} className={`app-press h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/50 transition-colors hover:bg-white/15 ${still ? "hidden" : "flex"}`}>
            <control.Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current.slug} exit={{ opacity: 0, y: still ? 0 : -14 }} transition={{ duration: 0.3 }} className="mt-4 flex flex-col gap-2.5">
            <motion.div {...pop} className={`${them} max-w-[88%]`}>{current.question}</motion.div>
            {stage >= 1 && (
              <motion.div {...pop} className="flex w-[88%] items-center gap-3 self-end rounded-[20px] rounded-br-[5px] bg-[#ffd9ae] p-1.5 pr-4 shadow-[0_10px_30px_-10px_rgba(16,41,44,0.55)]">
                <span className="relative block h-[56px] w-[56px] shrink-0 overflow-hidden rounded-[15px]"><Image src={current.image} alt="" fill sizes="56px" className="object-cover" /></span>
                <span className="min-w-0"><span className="block text-[15px]">Artace Studio! Here&apos;s my link</span><span className="block truncate text-[14px] font-semibold">{current.name}</span></span>
              </motion.div>
            )}
            {stage === 2 && (
              <motion.div key="typing" {...pop} aria-hidden="true" className={`${them} flex h-[42px] items-center gap-1.5`}>
                {[0, 1, 2].map((dot) => <span key={dot} className="affiliates-dot h-2 w-2 rounded-full bg-[#10292c]/55" style={{ animationDelay: `${dot * 150}ms` }} />)}
              </motion.div>
            )}
            {stage === SOLD && <motion.div key="thanks" {...pop} className={them}>{current.thanks} <strong className="whitespace-nowrap font-semibold text-[#0b6a4f]">+{rupees(commissionOn(current.price))} for you</strong></motion.div>}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
