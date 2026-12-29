"use client";

import { useEffect, useState } from "react";
import { formatInr } from "@/lib/gift-cards/designs";
import { scrollToBuilder, useGiftCard } from "./GiftCardProvider";

/** Phone-only bar, hidden while the hero or builder is on screen. Same hook as PortraitStickyBar. */
export default function GiftCardStickyBar() {
  const { amount } = useGiftCard();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const targets = ["gift-hero", "buy"].map((id) => document.getElementById(id)).filter((element) => element !== null);
    const visible = new Set<Element>(targets);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      setShown(visible.size === 0);
    });
    targets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div
      data-mobile-buybar={shown ? "shown" : "hidden"}
      inert={!shown}
      className={`fixed inset-x-0 bottom-0 z-[64] border-t border-black/[0.07] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-12px_rgba(0,0,0,0.18)] transition-transform duration-300 ease-out motion-reduce:transition-none md:hidden ${
        shown ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex h-[78px] items-center justify-between gap-3 px-4">
        <p className="text-[13px] text-[#6b6358]">
          <span className="block text-[17px] font-semibold text-[#1f1b16]">{formatInr(amount)}</span>
          gift card
        </p>
        <button
          type="button"
          onClick={scrollToBuilder}
          className="app-press h-12 rounded-[14px] bg-[#1f1b16] px-6 text-[15px] font-semibold text-white"
        >
          Make a gift card
        </button>
      </div>
    </div>
  );
}
