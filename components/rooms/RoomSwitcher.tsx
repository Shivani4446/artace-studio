"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { ROOM_LINKS } from "@/lib/rooms-nav";

/** One-tap move between rooms, with the current one scrolled into view. */
export default function RoomSwitcher({ currentHref }: { currentHref: string }) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>("[aria-current]");
    // Scroll the strip only. scrollIntoView could also move the page.
    if (list && current) list.scrollLeft = current.offsetLeft - (list.clientWidth - current.clientWidth) / 2;
  }, []);

  return (
    <nav aria-label="Shop by room" className="border-b border-black/10 bg-[#fcfaf7]">
      <ul ref={listRef} className="rooms-scroller relative mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-4 md:px-10">
        <li className="shrink-0">
          <Link href="/rooms" className="flex min-h-12 items-center gap-2 px-3 text-[14px] font-medium text-[#1f1f1f]">
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            All rooms
          </Link>
        </li>
        {ROOM_LINKS.map((room) => {
          const active = room.href === currentHref;
          return (
            <li key={room.href} className="shrink-0">
              <Link
                href={room.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center border-b-2 px-3 text-[14px] transition-colors ${
                  active
                    ? "border-[#1f1f1f] font-semibold text-[#1f1f1f]"
                    : "border-transparent text-[#5b5b5b] hover:text-[#1f1f1f]"
                }`}
              >
                {room.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
