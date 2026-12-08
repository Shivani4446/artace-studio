"use client";

import { useEffect, useState, type RefObject } from "react";
import { ShoppingBag } from "lucide-react";

type MobileBuyBarProps = {
  /** The page's own add-to-bag row; the bar steps aside while it's on screen. */
  targetRef: RefObject<HTMLElement | null>;
  price: string | null;
  regularPrice?: string | null;
  sizeLabel?: string | null;
  /** Short reassurance under the price, e.g. the shipping promise. */
  note?: string;
  onAddToBag: () => void;
  onBuyNow: () => void;
};

/**
 * Phone-only sticky purchase bar for product pages. The real add-to-bag
 * buttons sit below the gallery and the options, so most of the time a
 * shopper is reading or looking at photos they are off screen; this keeps
 * the price and the next step within thumb reach the whole way down,
 * the way shopping apps do. It hides while the in-page buttons are visible
 * so there are never two sets on screen.
 */
export default function MobileBuyBar({
  targetRef,
  price,
  regularPrice,
  sizeLabel,
  note,
  onAddToBag,
  onBuyNow,
}: MobileBuyBarProps) {
  const [targetVisible, setTargetVisible] = useState(true);

  useEffect(() => {
    const target = targetRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setTargetVisible(entry.isIntersecting), {
      rootMargin: "0px 0px -40px 0px",
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetRef]);

  const shown = !targetVisible;

  return (
    <div
      data-mobile-buybar={shown ? "shown" : "hidden"}
      aria-hidden={!shown}
      className={`fixed inset-x-0 bottom-0 z-[64] border-t border-black/[0.07] bg-white/[0.94] pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl transition-transform duration-300 ease-out md:hidden ${
        shown ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
    >
      <div className="flex h-[78px] items-center gap-2.5 px-4">
        <div className="min-w-0 flex-1">
          {price ? (
            <p className="flex items-baseline gap-1.5 font-inter">
              <span className="text-[17px] font-semibold text-[#1f1b16]">{price}</span>
              {regularPrice && regularPrice !== price ? (
                <span className="truncate text-[12.5px] text-[#8a8378] line-through">{regularPrice}</span>
              ) : null}
            </p>
          ) : null}
          <p className="truncate text-[11.5px] text-[#6b6358]">
            {[sizeLabel, note].filter(Boolean).join(" · ")}
          </p>
        </div>
        <button
          type="button"
          tabIndex={shown ? 0 : -1}
          onClick={onAddToBag}
          aria-label="Add to bag"
          className="app-press inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-[#1f1b16]/15 bg-white text-[#1f1b16]"
        >
          <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          tabIndex={shown ? 0 : -1}
          onClick={onBuyNow}
          className="app-press inline-flex h-12 shrink-0 items-center justify-center rounded-[14px] bg-[#1f1b16] px-6 text-[15px] font-semibold text-white"
        >
          Buy now
        </button>
      </div>
    </div>
  );
}
