import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LuxeChip from "@/components/atelier/LuxeChip";

type PriceTier = {
  label: string;
  range: string;
  href: string;
  background: string;
  textColor: string;
  subTextColor: string;
};

const PRICE_TIERS: PriceTier[] = [
  {
    label: "Starter Pieces",
    range: "Under ₹5,000",
    href: "/shop?maxPrice=5000",
    background: "bg-[#FAF7F2]",
    textColor: "text-[#1f1f1f]",
    subTextColor: "text-[#8a8478]",
  },
  {
    label: "Most Loved",
    range: "₹5,000 – ₹10,000",
    href: "/shop?minPrice=5000&maxPrice=10000",
    background: "bg-[#EFDFB8]",
    textColor: "text-[#1f1f1f]",
    subTextColor: "text-[#6b5a2f]",
  },
  {
    label: "Statement Art",
    range: "₹10,000 – ₹15,000",
    href: "/shop?minPrice=10000&maxPrice=15000",
    background: "bg-[#D4AF37]",
    textColor: "text-[#1f1f1f]",
    subTextColor: "text-[#4a3d1a]",
  },
  {
    label: "Premium Pieces",
    range: "₹15,000 – ₹25,000",
    href: "/shop?minPrice=15000&maxPrice=25000",
    background: "bg-[#4A3D2A]",
    textColor: "text-white",
    subTextColor: "text-white/70",
  },
  {
    // Capped where the Atelier begins, so the two never overlap.
    label: "Masterworks",
    range: "₹25,000 – ₹1,00,000",
    href: "/shop?minPrice=25000&maxPrice=100000",
    background: "bg-[#1f1f1f]",
    textColor: "text-white",
    subTextColor: "text-[#D4AF37]",
  },
];

/**
 * The top of the range: the Atelier's one-of-one originals (from ₹1,00,000,
 * see ATELIER_PRICE_FLOOR_INR). A wide black-and-gold card under the tiers,
 * styled after the Atelier page itself.
 */
const AtelierTier = () => (
  <Link
    href="/atelier-collection"
    className="group relative mt-4 grid overflow-hidden rounded-xl bg-[#0d0c0a] p-px md:mt-5 md:grid-cols-[1.25fr_1fr]"
    aria-label="The Atelier: one-of-one original paintings from ₹1,00,000"
  >
    {/* Gilt edge. */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-xl bg-[linear-gradient(120deg,#9c7a3c,#f1dfa6_30%,#c9a961_55%,#6f5424_80%,#d8bd7c)] opacity-70"
    />
    <div className="relative flex flex-col justify-between gap-8 rounded-l-xl bg-[radial-gradient(120%_120%_at_0%_0%,#231d13_0%,#0d0c0a_60%)] p-6 max-md:rounded-t-xl max-md:rounded-bl-none sm:p-8 md:min-h-[260px] lg:p-10">
      <div className="flex flex-wrap items-center gap-3">
        <LuxeChip textClassName="text-[14px]" />
        <p className="font-inter text-[12px] font-semibold uppercase tracking-[0.18em] text-[#c9a961]">
          The Atelier · One-of-One Originals
        </p>
      </div>
      <div>
        <p className="font-display text-[30px] leading-[1.05] text-[#f4efe6] sm:text-[38px] lg:text-[46px]">
          ₹1,00,000{" "}
          <span className="bg-gradient-to-r from-[#e9d29a] via-[#c9a961] to-[#9c7a3c] bg-clip-text italic text-transparent">
            &amp; above
          </span>
        </p>
        <p className="mt-3 max-w-[460px] font-inter text-[14px] leading-[1.65] text-[#f4efe6]/65 md:text-[15px]">
          Collector-grade paintings that exist once: never printed, never painted again, each with a
          Certificate of Authenticity and a private viewing on request.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 border-b border-[#c9a961]/60 pb-1 text-[13px] font-medium uppercase tracking-[0.16em] text-[#e9d29a] transition-colors group-hover:border-[#e9d29a]">
          Enter the Atelier
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </div>
      </div>
    </div>
    <div className="relative min-h-[220px] overflow-hidden rounded-r-xl max-md:rounded-b-xl max-md:rounded-tr-none">
      <Image
        src="/mahalakshmi-ambabai-painting.webp"
        alt="Shri Mahalakshmi, an original oil painting from the Atelier"
        fill
        sizes="(max-width: 767px) 100vw, 45vw"
        className="object-cover object-[50%_30%] transition-transform duration-[1.6s] ease-out group-hover:scale-[1.04]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0d0c0a]/70 via-transparent to-transparent md:bg-gradient-to-r md:from-[#0d0c0a] md:via-[#0d0c0a]/10 md:to-transparent" />
    </div>
  </Link>
);

const ShopByPrice = () => {
  return (
    <section className="w-full bg-[#f4f2ee] py-14 md:py-20">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-12">
        <p className="text-[16px] leading-[1.5] text-[#767676] md:text-[18px]">
          Shop by Budget
        </p>
        <h2 className="mt-4 font-display text-[32px] leading-[1.08] text-[#1f1f1f] sm:text-[40px] md:mt-5 md:text-[52px]">
          Find Art That Fits Your Vision, and Your Budget
        </h2>
        <p className="mt-4 max-w-2xl font-inter text-[16px] leading-[1.6] text-[#5b5b5b] md:mt-5 md:text-[18px]">
          Every price point at Artace Studio is 100% hand-painted, never
          printed, never mass-produced. Pick a range and start browsing.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:mt-12 md:gap-5 lg:grid-cols-5">
          {PRICE_TIERS.map((tier, index) => (
            <Link
              key={tier.label}
              href={tier.href}
              className={`group relative flex min-h-[180px] flex-col justify-between overflow-hidden rounded-xl p-6 transition-transform duration-500 hover:scale-[1.03] md:min-h-[220px] ${
                tier.background
              } ${index === PRICE_TIERS.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <p
                className={`font-inter text-[12px] font-semibold uppercase tracking-[0.12em] ${tier.subTextColor}`}
              >
                {tier.label}
              </p>
              <div>
                <p
                  className={`font-display text-[22px] leading-[1.15] md:text-[26px] ${tier.textColor}`}
                >
                  {tier.range}
                </p>
                <div
                  className={`mt-3 flex items-center gap-2 text-[13px] font-medium ${tier.textColor}`}
                >
                  Shop Now
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <AtelierTier />
      </div>
    </section>
  );
};

export default ShopByPrice;
