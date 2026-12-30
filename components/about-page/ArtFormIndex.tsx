"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ArtForm } from "@/lib/about/content";

/** The collection as an index: pointing at a name shows a painting from it. */
export default function ArtFormIndex({ forms }: { forms: (ArtForm & { image: string })[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_440px] lg:gap-20">
      <ul className="border-t border-[#0f1a45]/25">
        {forms.map(({ name, note, href, image }, index) => (
          <li key={name} className="border-b border-[#0f1a45]/25">
            <Link
              href={href}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              className="group flex min-h-[88px] items-center gap-4 py-3 lg:min-h-[92px]"
            >
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[2px] lg:hidden">
                <Image src={image} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1 lg:flex lg:items-baseline lg:justify-between lg:gap-6">
                <span className={`block font-display text-[28px] leading-tight transition-[color,transform] duration-300 md:text-[44px] ${index === active ? "lg:translate-x-3 lg:text-[#1f3aa8]" : ""}`}>{name}</span>
                <span className="mt-0.5 block text-[15px] leading-snug text-[#4a5170] lg:max-w-[220px] lg:text-right">{note}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="relative hidden lg:block" aria-hidden="true">
        <div className="sticky top-[calc(var(--app-header-h,139px)+32px)] aspect-[4/5] overflow-hidden rounded-[2px] bg-[#e6e9f5] shadow-[0_30px_60px_-24px_rgba(15,26,69,0.55)]">
          {forms.map(({ name, image }, index) => (
            <Image
              key={name}
              src={image}
              alt=""
              fill
              sizes="440px"
              className={`object-cover transition-[opacity,transform] duration-700 ease-out ${index === active ? "opacity-100" : "scale-[1.04] opacity-0"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
