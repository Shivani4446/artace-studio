import React from "react";
import Image, { getImageProps } from "next/image";
import { preload } from "react-dom";
import Link from "next/link";
import { ArrowRight, ShoppingCart, Star } from "lucide-react";
import HeroPriceAnchor from "./HeroPriceAnchor";

const HERO_ALT =
  "Gallery wall of handcrafted canvas paintings featuring Ganesha, Buddha, Shiva, and Radha Krishna in a modern living room";
// Below this width the portrait mobile crop is used (Tailwind md).
const DESKTOP_MEDIA = "(min-width: 768px)";
const MOBILE_MEDIA = "(max-width: 767px)";

const HeroSection = () => {
  // Art direction with one <picture>: each device downloads only its own
  // hero (previously two priority <Image>s preloaded BOTH on every device,
  // doubling the LCP download).
  const common = { alt: HERO_ALT, fill: true, sizes: "100vw", quality: 70 } as const;
  const { props: desktopProps } = getImageProps({ ...common, src: "/hero-section-bg.webp" });
  const {
    props: { srcSet: mobileSrcSet, ...imgProps },
  } = getImageProps({ ...common, src: "/hero-section-mobile-bg.webp" });

  // getImageProps doesn't preload; preload just the matching variant.
  preload(desktopProps.src, {
    as: "image",
    imageSrcSet: desktopProps.srcSet,
    imageSizes: "100vw",
    media: DESKTOP_MEDIA,
    fetchPriority: "high",
  });
  preload(imgProps.src, {
    as: "image",
    imageSrcSet: mobileSrcSet,
    imageSizes: "100vw",
    media: MOBILE_MEDIA,
    fetchPriority: "high",
  });

  return (
    <section className="relative isolate w-full overflow-hidden bg-black">
      <div className="relative h-[88vh] min-h-[560px] w-full bg-black md:h-[92vh] md:min-h-[620px]">
        <picture>
          <source media={DESKTOP_MEDIA} srcSet={desktopProps.srcSet} sizes="100vw" />
          <source media={MOBILE_MEDIA} srcSet={mobileSrcSet} sizes="100vw" />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- alt is in imgProps */}
          <img
            {...imgProps}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="object-cover object-center"
          />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent md:hidden" />

        <div className="relative z-10 h-full w-full">
          <div className="mx-auto flex h-full w-full max-w-[1440px] items-start px-6 pb-10 pt-16 md:items-center md:px-12 md:pb-0 md:pt-0">
            <div className="w-full text-left text-white md:w-[70%] lg:w-[64%]">
              <Link
                href="/reviews"
                className="hero-rise mb-4 inline-flex items-center gap-2 rounded-full bg-black/30 py-1 pl-1 pr-3 text-[12px] font-medium text-white/90 ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-black/45 md:mb-5 md:text-[13px]"
                aria-label="Rated 4.9 stars on Google. Read our reviews"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
                  <Image src="/google-logo.png" alt="" width={14} height={14} className="h-3.5 w-3.5" />
                </span>
                <span className="flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="h-3 w-3 fill-[#FBBC05] text-[#FBBC05]" />
                  ))}
                </span>
                Rated 4.9 stars on Google
              </Link>
              <h1 className="font-display text-[36px] leading-[1.1] md:text-[56px]">
                <span className="block md:whitespace-nowrap">Handcrafted Canvas Paintings,</span>
                <span className="block md:whitespace-nowrap">Bespoke to Your Vision</span>
              </h1>
              <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-white/90 md:mt-5 md:text-[18px]">
                Buy handcrafted canvas paintings online in India, from spiritual wall art
                and abstract statements to custom commissions shaped around your space,
                palette, and story.
              </p>
              <HeroPriceAnchor />
              <div className="mt-7 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  data-snow-ledge
                  href="/shop"
                  className="hero-cta hero-cta-primary hero-rise group inline-flex w-full items-center justify-center gap-3 rounded-md bg-white px-8 py-3 text-[17px] font-medium text-[#2f2f2f] sm:w-auto sm:text-[18px]"
                  style={{ animationDelay: "120ms" }}
                >
                  <span className="relative">Shop Now</span>
                  <ShoppingCart className="hero-cta-cart relative h-4 w-4" strokeWidth={2} />
                </Link>
                <Link
                  data-snow-ledge
                  href="/custom-order"
                  className="hero-cta hero-cta-ghost hero-rise group inline-flex w-full items-center justify-center rounded-md border border-white/80 px-7 py-3 text-[17px] font-medium text-white sm:w-auto sm:text-[18px]"
                  style={{ animationDelay: "240ms" }}
                >
                  <span className="relative">Have a Custom Order</span>
                  <ArrowRight className="hero-cta-arrow relative h-4 w-4" strokeWidth={2} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <Link
          href="/samora"
          className="absolute right-6 top-6 z-20 hidden items-center gap-2 rounded-full bg-[#F3ECDD] py-2.5 pl-4 pr-4 shadow-xl transition-transform duration-300 hover:scale-105 md:flex lg:right-10 lg:top-8"
        >
          <Image
            src="/samroa-logo.svg"
            alt="Samora"
            width={112}
            height={74}
            className="h-10 w-auto"
          />
          <ArrowRight className="h-4 w-4 text-[#5b4f3f]" />
        </Link>
      </div>
    </section>
  );
};

export default HeroSection;
