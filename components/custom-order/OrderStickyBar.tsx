"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { whatsappHref } from "@/components/rooms/filters";
import { scrollToBrief, trackBrief } from "./BriefProvider";

/** Phone-only bar, hidden while the hero or form is on screen. Same hook as PortraitStickyBar. */
export default function OrderStickyBar() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const targets = ["order-hero", "brief"].map((id) => document.getElementById(id)).filter((element) => element !== null);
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
        <button type="button" onClick={scrollToBrief} className="app-press h-12 flex-1 rounded-[14px] bg-[#17324d] px-5 text-[15px] font-semibold text-white">
          Describe your painting
        </button>
        <a
          href={whatsappHref("Hi Artace Studio, I'd like a custom painting. Here's my idea: ")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Talk on WhatsApp"
          onClick={() => trackBrief("whatsapp", { place: "bar" })}
          className="app-press flex h-12 w-12 items-center justify-center rounded-[14px] border border-black/20"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
