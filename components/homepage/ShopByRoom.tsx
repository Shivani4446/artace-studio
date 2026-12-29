import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROOMS } from "@/lib/rooms-content";

const FEATURED = ROOMS.slice(0, 5);
const MORE = ROOMS.slice(5);

const ShopByRoom = () => {
  return (
    <section className="w-full bg-[#f4f2ee] py-14 md:py-20">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-12">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <h2 className="max-w-[760px] font-display text-[32px] leading-[1.08] text-[#1f1f1f] sm:text-[40px] md:text-[52px]">
            Find the Piece Your Space Is Waiting For
          </h2>
          <Link
            href="/rooms"
            className="group inline-flex min-h-11 items-center gap-2 text-[16px] font-medium text-[#1f1f1f]"
          >
            Shop all rooms
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <div className="rooms-panels rooms-scroller -mx-6 mt-8 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 md:mx-0 md:mt-12 md:px-0 lg:overflow-visible">
          {FEATURED.map((room) => (
            <Link
              key={room.slug}
              href={`/rooms/${room.slug}`}
              className="rooms-panel relative block h-[340px] min-w-[74vw] snap-start overflow-hidden rounded-xl bg-[#d6d2ca] sm:min-w-[320px] lg:h-[440px] lg:min-w-0"
            >
              <Image
                src={room.image.src}
                alt={room.image.alt}
                fill
                className="object-cover"
                sizes="(max-width: 639px) 75vw, (max-width: 1023px) 320px, 50vw"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <span className="absolute inset-x-5 bottom-5 text-white">
                <span className="block font-display text-[22px] leading-[1.15]">{room.name}</span>
                <span className="rooms-panel-detail mt-1 hidden whitespace-nowrap font-inter text-[14px] text-white/85 lg:block">
                  {room.tagline}
                </span>
              </span>
            </Link>
          ))}
        </div>

        <ul className="mt-5 flex flex-wrap gap-2">
          {MORE.map((room) => (
            <li key={room.slug}>
              <Link
                href={`/rooms/${room.slug}`}
                className="app-press inline-flex min-h-11 items-center rounded-full border border-[#1f1f1f]/20 bg-white px-4 text-[14px] font-medium text-[#1f1f1f] transition-colors hover:border-[#1f1f1f]"
              >
                {room.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ShopByRoom;
