"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import ChipGroup from "@/components/rooms/ChipGroup";
import RoomProductCard from "@/components/rooms/RoomProductCard";
import { BUDGETS, THEMES, matchesBudget, matchesTheme, type BudgetId, type ThemeId } from "@/components/rooms/filters";
import type { RoomProductCard as RoomProduct } from "@/lib/rooms";

type FinderRoom = { slug: string; name: string; productSlugs: readonly string[] };

const MAX_RESULTS = 4;

/** Room, budget and style in, up to four paintings out. No submit step. */
export default function ArtFinder({ rooms, products }: { rooms: FinderRoom[]; products: RoomProduct[] }) {
  const [roomSlug, setRoomSlug] = useState(rooms[0].slug);
  const [budget, setBudget] = useState<BudgetId>("any");
  const [theme, setTheme] = useState<ThemeId>("all");
  const reduceMotion = useReducedMotion();
  const bySlug = useMemo(() => new Map(products.map((product) => [product.slug, product])), [products]);

  if (products.length === 0) return null;

  const room = rooms.find((item) => item.slug === roomSlug) ?? rooms[0];
  const inRoom = room.productSlugs
    .map((slug) => bySlug.get(slug))
    .filter((product): product is RoomProduct => Boolean(product));
  const matches = inRoom.filter((p) => matchesBudget(p, budget) && matchesTheme(p, theme));
  // Rather than a dead end, fall back to the room's picks and say so.
  const results = (matches.length > 0 ? matches : inRoom).slice(0, MAX_RESULTS);

  return (
    <section id="art-finder" className="scroll-mt-32 bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <h2 className="max-w-[760px] font-display text-[32px] leading-[1.1] text-[#1f1f1f] md:text-[48px]">
          Three taps to a shortlist
        </h2>
        <div className="mt-8 space-y-5">
          <div>
            <p className="mb-2 text-[15px] font-semibold text-[#1f1f1f]">Which room?</p>
            <ChipGroup
              label="Room"
              options={rooms.map((item) => ({ id: item.slug, label: item.name }))}
              value={roomSlug}
              onChange={setRoomSlug}
            />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="min-w-0">
              <p className="mb-2 text-[15px] font-semibold text-[#1f1f1f]">What budget?</p>
              <ChipGroup label="Budget" options={BUDGETS} value={budget} onChange={setBudget} />
            </div>
            <div className="min-w-0">
              <p className="mb-2 text-[15px] font-semibold text-[#1f1f1f]">What style?</p>
              <ChipGroup label="Style" options={THEMES} value={theme} onChange={setTheme} />
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-black/10 pt-5">
          <p aria-live="polite" className="text-[15px] text-[#5b5b5b]">
            {matches.length > 0
              ? `${matches.length} ${matches.length === 1 ? "match" : "matches"} for ${room.name.toLowerCase()}`
              : `No exact match. Here are our top picks for ${room.name.toLowerCase()}.`}
          </p>
          <Link
            href={`/rooms/${room.slug}`}
            className="group inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-[#1f1f1f]"
          >
            See everything for {room.name.toLowerCase()}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 md:gap-x-6 lg:grid-cols-4">
          <AnimatePresence initial={false} mode="popLayout">
            {results.map((product, index) => (
              <motion.li
                key={product.id}
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : index * 0.05 }}
              >
                <RoomProductCard product={product} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  );
}
