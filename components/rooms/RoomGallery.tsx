"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import ChipGroup from "@/components/rooms/ChipGroup";
import Price from "@/components/rooms/Price";
import { ROOM_GROUPS, type RoomGroup } from "@/lib/rooms-nav";

export type GalleryRoom = {
  slug: string;
  name: string;
  tagline: string;
  group: RoomGroup;
  image: { src: string; alt: string };
  count: number;
  fromPrice: number | null;
};

type GroupFilter = "all" | RoomGroup;

export default function RoomGallery({ rooms }: { rooms: GalleryRoom[] }) {
  const [group, setGroup] = useState<GroupFilter>("all");
  const reduceMotion = useReducedMotion();
  const visible = rooms.filter((room) => group === "all" || room.group === group);

  return (
    <div>
      <ChipGroup<GroupFilter>
        label="Filter rooms"
        value={group}
        onChange={setGroup}
        options={[
          { id: "all", label: "All rooms", count: rooms.length },
          ...ROOM_GROUPS.map((item) => ({
            ...item,
            count: rooms.filter((room) => room.group === item.id).length,
          })),
        ]}
      />
      <ul className="mt-6 grid grid-cols-2 gap-3 md:mt-8 md:gap-5 lg:grid-cols-6">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((room, index) => {
            // Unfiltered desktop rhythm for ten rooms: 2 wide, 3, 3, 2 wide.
            const isWide = group === "all" ? index < 2 || index > 7 : visible.length === 2;
            return (
              <motion.li
                key={room.slug}
                layout={!reduceMotion}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.35 }}
                className={isWide ? "lg:col-span-3" : "lg:col-span-2"}
              >
                <Link
                  href={`/rooms/${room.slug}`}
                  className="group relative block h-[230px] overflow-hidden rounded-[16px] sm:h-[340px] md:rounded-[20px] bg-[#d6d2ca] md:h-[440px]"
                >
                  <Image
                    src={room.image.src}
                    alt={room.image.alt}
                    fill
                    sizes={`(max-width: 639px) 50vw, (max-width: 1023px) 50vw, ${isWide ? "50vw" : "33vw"}`}
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <span className="absolute right-4 top-4 hidden sm:flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1f1f1f] transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="absolute inset-x-4 bottom-4 text-white md:inset-x-7 md:bottom-6">
                    <span className="block font-display text-[20px] leading-tight sm:text-[26px] md:text-[32px]">{room.name}</span>
                    <span className="mt-1 hidden text-[15px] sm:block text-white/85">{room.tagline}</span>
                    {room.count > 0 && room.fromPrice !== null && (
                      <span className="mt-1.5 block text-[13px] sm:mt-3 sm:text-[14px] font-medium">
                        {room.count} paintings from <Price amount={room.fromPrice} />
                      </span>
                    )}
                  </span>
                </Link>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
