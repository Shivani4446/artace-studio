"use client";

import { useEffect, useState } from "react";
import { scrollToEstimator, usePortraitOrder } from "./PortraitOrderProvider";

/**
 * Phone-only bar with the running price, shown between the hero and the footer
 * except while the estimator itself is on screen. Uses the same
 * data-mobile-buybar hook as product pages, so the chat and WhatsApp buttons
 * lift out of its way (see --app-bottom-offset in globals.css).
 */
export default function PortraitStickyBar() {
  const { estimate, photos } = usePortraitOrder();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const targets = ["portrait-hero", "portrait-match", "estimator"]
      .map((id) => document.getElementById(id))
      .filter((element) => element !== null);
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
      <div className="flex h-[78px] items-center gap-3 px-4">
        {estimate && (
          <p className="min-w-0 flex-1 text-[12.5px] text-[#6b6358]">
            <span className="block text-[17px] font-semibold text-[#1f1b16]">
              ₹{estimate.depositAmount.toLocaleString("en-IN")} today
            </span>
            of ₹{estimate.estimatedPrice.toLocaleString("en-IN")} total
          </p>
        )}
        <button
          type="button"
          onClick={scrollToEstimator}
          className="app-press ml-auto inline-flex h-12 shrink-0 items-center justify-center rounded-[14px] bg-[#1f1b16] px-6 text-[15px] font-semibold text-white"
        >
          {photos.length ? "Finish my order" : "Start my portrait"}
        </button>
      </div>
    </div>
  );
}
