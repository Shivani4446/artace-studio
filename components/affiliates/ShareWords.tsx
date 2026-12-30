"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { PLACES } from "@/lib/affiliates/content";

export default function ShareWords() {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const still = useReducedMotion();
  const { id, name, place, words } = PLACES[active];

  const choose = (index: number) => {
    setActive(index);
    setCopied(null);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (active + move + PLACES.length) % PLACES.length;
    choose(next);
    document.getElementById(`share-tab-${PLACES[next].id}`)?.focus();
  };
  const copy = () => navigator.clipboard.writeText(words).then(() => setCopied("yes"), () => setCopied("no"));

  return (
    <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
      <div role="tablist" aria-label="Where you share" onKeyDown={onKeyDown} className="flex flex-wrap gap-x-7 gap-y-1 lg:flex-col lg:gap-0">
        {PLACES.map((item, index) => (
          <button
            key={item.id}
            id={`share-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls="share-panel"
            tabIndex={index === active ? 0 : -1}
            onClick={() => choose(index)}
            className={`min-h-[52px] text-left font-display text-[28px] leading-[1.2] transition-colors duration-300 lg:min-h-[84px] lg:text-[60px] ${index === active ? "text-[#ffb066] max-lg:underline max-lg:decoration-2 max-lg:underline-offset-8" : "text-white/70 hover:text-white"}`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div id="share-panel" role="tabpanel" aria-labelledby={`share-tab-${id}`} className="lg:min-h-[430px]">
        <motion.div key={id} initial={still ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
          <h3 className="text-[17px] font-semibold">Where the link goes</h3>
          <p className="mt-2 max-w-[560px] text-[18px] leading-[1.6] text-white/90">{place}</p>
          <h3 className="mt-8 text-[17px] font-semibold">Words you can borrow</h3>
          <div className="mt-3 bg-white p-5 text-[#10292c] sm:p-7">
            <div className="whitespace-pre-line text-[18px] leading-[1.6] md:text-[20px]">{words}</div>
            <button type="button" onClick={copy} aria-label={`Copy the ${name} words`} className="app-press mt-6 inline-flex min-h-[48px] items-center gap-2 bg-[#10292c] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-black">
              {copied === "yes" ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
              {copied === "yes" ? "Copied" : "Copy"}
            </button>
            <span role="status" className="ml-4 text-[15px]">{copied === "no" ? "Couldn't copy. Select the text instead." : ""}</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
