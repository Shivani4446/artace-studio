"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PORTRAIT_WORKS, type PortraitWork } from "@/lib/custom-portraits/gallery";
import { scrollToEstimator, trackPortrait, usePortraitOrder } from "./PortraitOrderProvider";

/** Every finished portrait, side by side at one height. Choosing one starts an order of that type. */
export default function PortraitGallery() {
  const { setPortraitType } = usePortraitOrder();

  const choose = (work: PortraitWork) => {
    setPortraitType(work.type);
    trackPortrait("gallery_selected", { type: work.type });
    scrollToEstimator();
  };

  return (
    <section className="overflow-hidden py-14 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 md:px-12 xl:px-0">
        <h2 className="font-display text-[30px] leading-[1.1] md:text-[44px]">Portraits we&apos;ve painted for real people</h2>
        <p className="mt-3 max-w-[560px] text-[16px] leading-[1.65] text-[#595959] md:text-[17px]">
          Each one started as a photo. Pick one you like to start yours.
        </p>
      </div>
      <ul className="app-no-scrollbar mt-8 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:scroll-px-6 sm:px-6 md:mt-10 md:scroll-px-12 md:gap-5 md:px-12 xl:scroll-px-[calc((100vw-1200px)/2)] xl:px-[calc((100vw-1200px)/2)]">
        {PORTRAIT_WORKS.map((work) => (
          <li key={work.src} className="shrink-0 snap-start">
            <button type="button" onClick={() => choose(work)} className="group block text-left">
              <span
                className="relative block h-[340px] max-w-[84vw] overflow-hidden bg-[#eadfce] md:h-[430px]"
                style={{ aspectRatio: work.width / work.height }}
              >
                <Image
                  src={work.src}
                  alt={work.alt}
                  fill
                  sizes="(max-width: 768px) 84vw, 660px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                  style={{ objectPosition: work.focus }}
                />
              </span>
              <span className="mt-3 flex items-center gap-2 text-[15px] font-medium text-[#1f1f1f]">
                {work.title}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
              <span className="block min-h-[21px] text-[14px] text-[#6b655c]">
                {work.artist ? `Painted by ${work.artist}` : "Painted by hand"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
