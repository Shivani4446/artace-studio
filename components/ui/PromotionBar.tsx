"use client";

import React from "react";
import { OPEN_PROMOTION_EVENT } from "./promotion";
import { useActivePromotion } from "./useActivePromotion";

// Site-wide offer shown on every page. Static (no marquee) so it reads at a
// glance. The code itself stays lead-gated: "Get your code" opens the
// PromotionModal, which reveals it after email + phone. During a seasonal
// campaign (Christmas) it switches to that offer and its colours.
const PromotionBar = () => {
  const promotion = useActivePromotion();
  const isChristmas = promotion.kind === "christmas";
  const openPromotion = () => {
    window.dispatchEvent(new Event(OPEN_PROMOTION_EVENT));
  };

  return (
    <div
      className={`flex min-h-9 w-full items-center justify-center px-4 py-1.5 text-center text-white ${
        isChristmas ? "bg-gradient-to-r from-[#5a0e14] via-[#8b1a22] to-[#5a0e14]" : "bg-black"
      }`}
    >
      <p className="text-[12px] font-medium tracking-[0.06em] sm:text-[13px]">
        {isChristmas ? (
          <>
            <span aria-hidden="true" className="mr-1.5 text-[#f1d27a]">
              ✦
            </span>
            <span className="font-semibold text-[#f1d27a]">
              <span className="sm:hidden">Christmas: {promotion.percent}% off on ₹5,000+</span>
              <span className="hidden sm:inline">Christmas Sale: {promotion.percent}% off orders above ₹5,000</span>
            </span>
            <span className="hidden sm:inline">
              <span className="mx-2 text-white/40" aria-hidden="true">
                ·
              </span>
              Ends Christmas Eve, midnight
            </span>
          </>
        ) : (
          <>
            <span className="font-semibold text-[#D4AF37]">{promotion.percent}% off every order</span>
            <span className="hidden sm:inline">
              <span className="mx-2 text-white/40" aria-hidden="true">
                ·
              </span>
              Free Pan-India Shipping
            </span>
          </>
        )}
        <span className="mx-2 text-white/40" aria-hidden="true">
          ·
        </span>
        <button
          type="button"
          onClick={openPromotion}
          className={`font-semibold underline underline-offset-4 transition-colors ${
            isChristmas ? "hover:text-[#f1d27a]" : "hover:text-[#D4AF37]"
          }`}
        >
          Get your code
        </button>
      </p>
    </div>
  );
};

export default PromotionBar;
