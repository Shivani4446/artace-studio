"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { commissionOn } from "@/lib/affiliates/content";
import { rupees } from "@/lib/rewards/content";

type Reply = "link" | "forgot";
const them = "max-w-[84%] self-start rounded-[18px] rounded-bl-[4px] bg-white px-4 py-2.5 text-[#10292c]";
const me = "max-w-[84%] self-end rounded-[18px] rounded-br-[4px] bg-[#ffd9ae] text-[#10292c]";

/** Same question, two answers. Picking one plays out the rest of the chat. */
export default function HeroChat({ price }: { price: number }) {
  const [reply, setReply] = useState<Reply | null>(null);
  const still = useReducedMotion();

  // Plays the better answer by itself, so nobody has to tap to get the point.
  useEffect(() => {
    const timer = window.setTimeout(() => setReply((current) => current ?? "link"), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  const pop = (delay: number) => ({
    initial: still ? false : ({ opacity: 0, y: 14, scale: 0.96 } as const),
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { delay: still ? 0 : delay, type: "spring" as const, stiffness: 320, damping: 26 },
  });

  const option = (id: Reply, label: string) => (
    <button
      type="button"
      aria-pressed={reply === id}
      onClick={() => setReply(id)}
      className={`app-press min-h-[48px] flex-1 rounded-[12px] border px-3 py-2 text-left text-[15px] font-semibold leading-tight transition-colors ${reply === id ? "border-[#ff8a1f] bg-[#ff8a1f] text-[#10292c]" : "border-white/50 text-white hover:bg-white/10"}`}
    >
      {label}
    </button>
  );

  return (
    <div data-testid="hero-chat" className="flex flex-col bg-[#08393f] p-4 text-[16px] leading-[1.4] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] sm:p-5">
      {/* Fixed height: the page must not jump while messages arrive. */}
      <div aria-live="polite" className="flex h-[318px] sm:h-[296px] flex-col gap-2.5">
        <div className={them}>Your living room! Where&apos;s that painting from?</div>
        {reply === "link" && (
          <>
            <motion.div key="card" {...pop(0.05)} className={`${me} w-[84%] shrink-0 p-1.5`}>
              <span className="flex items-center gap-3">
                <span className="relative block h-[64px] w-[64px] shrink-0 overflow-hidden rounded-[13px]"><Image src="/team/camel.webp" alt="" fill sizes="64px" className="object-cover" /></span>
                <span className="min-w-0"><span className="block font-semibold">Rajasthani Camel</span><span className="block truncate text-[13px] sm:text-[14px]">artacestudio.com…?ref=<strong>you</strong></span></span>
              </span>
              <span className="block px-2.5 pb-1 pt-2">Artace Studio. Here&apos;s my link</span>
            </motion.div>
            <motion.div key="ordered" {...pop(1.1)} className={them}>Just ordered it!</motion.div>
            <motion.div key="earned" {...pop(1.9)} className="mt-auto flex items-baseline gap-3 text-white">
              <span className="font-display text-[46px] leading-none text-[#ffb066]">{rupees(commissionOn(price))}</span>
              <span className="text-[15px] leading-snug">for you. That&apos;s 10% of {rupees(price)}.</span>
            </motion.div>
          </>
        )}
        {reply === "forgot" && (
          <>
            <motion.div key="forgot" {...pop(0.05)} className={`${me} px-4 py-2.5`}>Some shop online, I forget which</motion.div>
            <motion.div key="okay" {...pop(0.9)} className={them}>Oh, okay. Never mind</motion.div>
            <motion.div key="nothing" {...pop(1.5)} className="mt-auto flex items-baseline gap-3 text-white">
              <span className="font-display text-[46px] leading-none">₹0</span>
              <span className="text-[15px] leading-snug">Same painting, same question.</span>
            </motion.div>
          </>
        )}
      </div>
      <div className="mt-4 border-t border-white/25 pt-4">
        <div className="text-[15px] text-white">What do you say?</div>
        <div className="mt-2.5 flex gap-2">{option("link", "“Here's my link”")}{option("forgot", "“I forget”")}</div>
      </div>
    </div>
  );
}
