"use client";

import { ArrowUp, Camera } from "lucide-react";
import PhotoPicker from "./PhotoPicker";
import { scrollToEstimator, usePortraitOrder } from "./PortraitOrderProvider";

const buttonClass =
  "app-press inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-[#fbf6ec] px-8 text-[16px] font-semibold text-[#2c1215] transition-colors hover:bg-white";

export default function PortraitFinalCta() {
  const { photos, estimate } = usePortraitOrder();
  return (
    <section className="bg-[#4a2024] px-4 py-16 text-center text-[#fbf6ec] sm:px-6 md:py-24">
      <h2 className="mx-auto max-w-[720px] font-display text-[32px] leading-[1.1] md:text-[50px]">
        The photo is probably already on your phone
      </h2>
      <p className="mx-auto mt-4 max-w-[520px] text-[16px] leading-[1.65] text-[#fbf6ec]/80 md:text-[18px]">
        {estimate
          ? `Reserve your portrait with ₹${estimate.depositAmount.toLocaleString("en-IN")} today. Fully refunded if you don't go ahead after seeing the concept.`
          : "Start with 10% today. Fully refunded if you don't go ahead after seeing the concept."}
      </p>
      <div className="mt-8">
        {photos.length ? (
          <button type="button" onClick={scrollToEstimator} className={buttonClass}>
            Finish my order
            <ArrowUp className="h-[18px] w-[18px]" />
          </button>
        ) : (
          // Clicking opens the file picker; the page waits at the estimator behind it.
          <span onClick={scrollToEstimator}>
            <PhotoPicker className={buttonClass}>
              <Camera className="h-[18px] w-[18px]" />
              Add your photo
            </PhotoPicker>
          </span>
        )}
      </div>
    </section>
  );
}
