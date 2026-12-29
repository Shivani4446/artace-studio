"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import ChipGroup from "@/components/rooms/ChipGroup";
import RoomProductCard from "@/components/rooms/RoomProductCard";
import {
  BUDGETS,
  THEMES,
  matchesBudget,
  matchesTheme,
  whatsappHref,
  type BudgetId,
  type ThemeId,
} from "@/components/rooms/filters";
import type { RoomProductCard as RoomProduct } from "@/lib/rooms";

type SortId = "picks" | "low" | "high";

const HELP_CARD_POSITION = 5;

export default function RoomCollection({ roomName, products }: { roomName: string; products: RoomProduct[] }) {
  const [budget, setBudget] = useState<BudgetId>("any");
  const [theme, setTheme] = useState<ThemeId>("all");
  const [sort, setSort] = useState<SortId>("picks");
  const reduceMotion = useReducedMotion();
  const room = roomName.toLowerCase();

  // Each group's counts respect the other group's choice, so a chip never
  // promises paintings that the current combination can't show.
  const budgetOptions = BUDGETS.map((item) => ({
    id: item.id,
    label: item.label,
    count: products.filter((p) => matchesBudget(p, item.id) && matchesTheme(p, theme)).length,
  }));
  const themeOptions = THEMES.filter(
    (item) => products.some((product) => matchesTheme(product, item.id))
  ).map((item) => ({
    ...item,
    count: products.filter((p) => matchesTheme(p, item.id) && matchesBudget(p, budget)).length,
  }));

  const visible = useMemo(() => {
    const filtered = products.filter((p) => matchesBudget(p, budget) && matchesTheme(p, theme));
    if (sort === "picks") return filtered;
    const direction = sort === "low" ? 1 : -1;
    return [...filtered].sort((a, b) => direction * ((a.price ?? 0) - (b.price ?? 0)));
  }, [products, budget, theme, sort]);

  if (products.length === 0) {
    return (
      <div className="rounded-[18px] border border-black/10 bg-white p-8 text-center">
        <p className="text-[16px] leading-relaxed text-[#5b5b5b]">
          We couldn&apos;t load these paintings just now.{" "}
          <Link href="/shop" className="font-medium text-[#1f1f1f] underline underline-offset-4">
            Browse all paintings
          </Link>{" "}
          or refresh the page in a minute.
        </p>
      </div>
    );
  }

  // null marks the "ask us" card, which sits among the first few paintings.
  const cards = [...visible.slice(0, HELP_CARD_POSITION), null, ...visible.slice(HELP_CARD_POSITION)];

  const helpCard = (
    <a
      href={whatsappHref(`Hi Artace Studio, please help me choose a painting for my ${room}. I'll share a photo of the wall.`)}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full min-h-[260px] flex-col justify-between rounded-[14px] bg-[#22382f] p-5 text-white transition-colors hover:bg-[#1a2c25] md:p-7"
    >
      <MessageCircle className="h-7 w-7" strokeWidth={1.5} aria-hidden="true" />
      <span>
        <span className="block font-display text-[21px] leading-[1.2] md:text-[27px]">
          Not sure? Send us a photo of your wall
        </span>
        <span className="mt-3 block text-[14px] leading-relaxed text-white/80 md:text-[15px]">
          We&apos;ll suggest a painting and a size on WhatsApp.
        </span>
        <span className="mt-4 inline-block border-b border-white/50 pb-0.5 text-[14px] font-medium group-hover:border-white">
          Ask the studio
        </span>
      </span>
    </a>
  );

  return (
    <div>
      <div className="space-y-2">
        <ChipGroup label="Filter by budget" options={budgetOptions} value={budget} onChange={setBudget} />
        {themeOptions.length > 2 && (
          <ChipGroup label="Filter by style" options={themeOptions} value={theme} onChange={setTheme} />
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border-t border-black/10 pt-4">
        <p aria-live="polite" className="text-[14px] text-[#5b5b5b]">
          {visible.length} {visible.length === 1 ? "painting" : "paintings"}
        </p>
        <label className="flex items-center gap-2 text-[14px] text-[#5b5b5b]">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortId)}
            className="min-h-11 rounded-full border border-[#1f1f1f]/20 bg-white px-4 text-[14px] font-medium text-[#1f1f1f]"
          >
            <option value="picks">Our picks</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </label>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6 md:gap-y-12 xl:grid-cols-4">
        <AnimatePresence initial={false} mode="popLayout">
          {cards.map((product) => (
            <motion.li
              key={product?.id ?? "help"}
              layout={!reduceMotion}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
            >
              {product ? <RoomProductCard product={product} /> : helpCard}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
