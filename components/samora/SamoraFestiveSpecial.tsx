import Link from "next/link";
import { ArrowUpRight, Gift } from "lucide-react";
import SamoraProductCard, { type SamoraProduct } from "@/components/samora/SamoraProductCard";
import { getActivePromotion } from "@/components/ui/promotion";
import {
  ChristmasBaubles,
  ChristmasStar,
  PineSprig,
  Snowflake,
} from "@/components/ui/ChristmasDecor";

// Samora's Christmas section. The offer is the same one the main Artace site
// runs (one shared coupon works at both checkouts): the Christmas code until
// it ends, then the evergreen code. Read at render time; the Samora home page
// revalidates every 60s, so the switch shows within a minute.

const RibbonItem = ({ label }: { label: string }) => (
  <span className="flex items-center gap-3 whitespace-nowrap px-5">
    <ChristmasStar className="h-2.5 w-2.5 text-[#e8c07d]" />
    <span className="text-[11.5px] font-semibold uppercase tracking-[0.2em] text-white/85 sm:text-[12px]">
      {label}
    </span>
  </span>
);

const OfferRibbon = ({ items }: { items: string[] }) => (
  <div className="samora-gentle-drift relative z-10 mt-8 overflow-hidden border-y border-[#e8c07d]/30 bg-[#5a0e14]/55 py-2.5">
    {/* The two halves must render the same sequence: the animation is a
        translateX(-50%). */}
    <div className="flex w-max animate-[marquee_34s_linear_infinite] items-center">
      <div className="flex items-center">
        {items.map((item, index) => (
          <RibbonItem key={index} label={item} />
        ))}
      </div>
      <div className="flex items-center" aria-hidden="true">
        {items.map((item, index) => (
          <RibbonItem key={index} label={item} />
        ))}
      </div>
    </div>
  </div>
);

const SamoraFestiveSpecial = ({ products }: { products: SamoraProduct[] }) => {
  if (products.length === 0) return null;

  const promotion = getActivePromotion();
  const isChristmas = promotion.kind === "christmas";
  const { code, percent } = promotion;

  const ribbon = isChristmas
    ? [
        "Samora Christmas",
        `Flat ${percent}% Off Orders Above ₹5,000`,
        `Use Code ${code}`,
        "Till Christmas Eve, Midnight",
        "Handmade Gifts, Gift-Ready",
      ]
    : [
        "Samora Gifting",
        `${percent}% Off Every Order`,
        `Use Code ${code}`,
        "Thoughtful Handmade Gifts",
        "Handmade in Small Batches",
      ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0c2419] via-[#14402b] to-[#2b2420] py-14 md:py-20">
      {/* Snow falling across the whole section. */}
      <div aria-hidden="true" className="xmas-snow pointer-events-none absolute inset-0" />

      {/* Warm and cool light drifting on offset delays. */}
      <div
        aria-hidden="true"
        className="samora-glow-drift pointer-events-none absolute -left-28 -top-28 h-[24rem] w-[24rem] rounded-full bg-[#e8c07d]/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="samora-glow-drift pointer-events-none absolute -bottom-32 -right-24 h-[28rem] w-[28rem] rounded-full bg-[#9b1c23]/35 blur-3xl"
        style={{ animationDelay: "-9s" }}
      />

      {/* Ornaments hanging from the top edge, on the right. */}
      <ChristmasBaubles id="samora" className="pointer-events-none absolute right-4 top-0 z-[1] w-[220px] sm:right-10 sm:w-[300px] lg:right-24 lg:w-[380px]" />

      {/* Large faint snowflakes for texture. */}
      <Snowflake className="samora-flake-turn pointer-events-none absolute -left-16 top-36 h-56 w-56 text-white opacity-[0.06]" />
      <Snowflake className="samora-flake-turn pointer-events-none absolute -bottom-16 right-[38%] hidden h-72 w-72 text-white opacity-[0.05] lg:block" />

      <div className="relative mx-auto max-w-[1320px] px-5 pt-16 sm:pt-10 md:px-10 md:pt-6">
        <div className="max-w-[660px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#e8c07d]/35 bg-[#e8c07d]/10 px-4 py-1.5 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#e8c07d]">
            <ChristmasStar className="samora-star-twinkle h-3.5 w-3.5" />
            {isChristmas ? "Samora Christmas" : "Samora Gifting"}
          </span>

          <h2 className="font-samora-display mt-5 text-[32px] leading-[1.14] text-white sm:text-[38px] md:text-[48px]">
            Handmade for Christmas. <span className="text-[#e8c07d]">Wrapped with Love.</span>
          </h2>

          <p className="mt-4 max-w-[38rem] text-[16px] leading-[1.7] text-white/75 md:text-[17px]">
            Small-batch totes and coasters, made by hand for the people on your list and the table you&apos;ll
            gather around.{" "}
            {isChristmas ? (
              <>
                Take a <span className="font-semibold text-white">flat {percent}% off orders of ₹5,000 or more</span> with code{" "}
                <span className="font-semibold text-[#e8c07d]">{code}</span>, until midnight on Christmas Eve.
              </>
            ) : (
              <>
                Take <span className="font-semibold text-white">{percent}% off every order</span> with code{" "}
                <span className="font-semibold text-[#e8c07d]">{code}</span>.
              </>
            )}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
            <div className="inline-flex items-center gap-3 rounded-xl border border-dashed border-[#e8c07d]/60 bg-black/25 px-4 py-2.5">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-white/55">Code</span>
              <span className="font-mono text-[16px] font-semibold tracking-[0.12em] text-[#e8c07d] sm:text-[17px]">
                {code}
              </span>
            </div>
            <span className="inline-flex items-center gap-2 text-[14px] text-white/75">
              <Gift className="h-4 w-4 text-[#e8c07d]" />
              {isChristmas ? `${percent}% off above ₹5,000 · ends Christmas Eve` : `${percent}% off every order`}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/samora/shop"
              className="group inline-flex items-center gap-2 rounded-full bg-[#9b1c23] px-7 py-3.5 text-[14.5px] font-medium text-white shadow-[0_14px_30px_-12px_rgba(155,28,35,0.8)] transition-colors hover:bg-[#7d151b]"
            >
              Shop Christmas Gifts
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/samora/corporate-gifting"
              className="inline-flex items-center rounded-full border border-white/25 px-6 py-3.5 text-[14.5px] font-medium text-white/90 transition-colors hover:border-[#e8c07d]/60 hover:text-[#e8c07d]"
            >
              Gifting for teams
            </Link>
          </div>
        </div>
      </div>

      <OfferRibbon items={ribbon} />

      <div className="relative mx-auto max-w-[1320px] px-5 md:px-10">
        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 md:mt-12 lg:grid-cols-4">
          {products.map((product) => (
            <SamoraProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      <PineSprig className="pointer-events-none absolute -bottom-3 -left-4 w-44 rotate-[8deg] opacity-90 md:w-56" />
    </section>
  );
};

export default SamoraFestiveSpecial;
