"use client";

import { ArrowDown, Check } from "lucide-react";
import { whatsappHref } from "@/components/rooms/filters";
import { scrollToBrief, trackBrief } from "./BriefProvider";
import StageCanvas from "./StageCanvas";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

export default function CustomOrderHero() {
  return (
    <section id="order-hero" className="overflow-hidden bg-[#17324d] text-white">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 py-12 sm:px-6 md:px-12 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 xl:px-0">
        <div>
          <h1 className="rooms-rise max-w-[600px] text-balance font-display text-[36px] leading-[1.1] md:text-[56px]">
            Custom paintings, made by hand to your idea
          </h1>
          <p className="rooms-rise mt-5 max-w-[520px] text-[17px] leading-[1.6] text-white/85 [animation-delay:90ms] md:text-[19px]">
            Tell us the subject, the size and the colours. An Indian artist paints it for your wall, and you see
            it take shape along the way.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={scrollToBrief}
              className="app-press inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-[#f0a04b] px-7 text-[16px] font-semibold text-[#1d1408] transition-colors hover:bg-[#f7b066] max-sm:w-full"
            >
              Describe your painting
              <ArrowDown className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            <a
              href={whatsappHref("Hi Artace Studio, I'd like a custom painting. Here's my idea: ")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackBrief("whatsapp", { place: "hero" })}
              className="app-press inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] border border-white/35 px-6 text-[16px] font-medium transition-colors hover:border-white hover:bg-white/10 max-sm:w-full"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Talk on WhatsApp
            </a>
          </div>
          <ul className="mt-8 flex flex-col gap-2.5 text-[15px] text-white/85">
            {[
              "No payment to send your idea, and a reply within 24 hours",
              "About 4-5 days to paint, with free delivery in India",
              "A Certificate of Authenticity with every commission",
            ].map((text) => (
              <li key={text} className="flex items-start gap-2.5">
                <Check className="mt-[3px] h-4 w-4 shrink-0 text-[#f0a04b]" strokeWidth={2.5} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <StageCanvas />
      </div>
    </section>
  );
}
