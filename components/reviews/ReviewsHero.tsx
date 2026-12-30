"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import { HERO_SLIDES, REVIEWS } from "@/lib/reviews/content";

type Props = { prices: Record<string, { price: number | null; from: boolean }> };

const SLIDE_MS = 6500;
const FACTS = ["Certificate of Authenticity with every original", "Free shipping across India", "Studio in Pune you can visit"];

/** A gallery wall that takes its colour from the painting on show, with the buyer's words beside it. */
export default function ReviewsHero({ prices }: Props) {
  const { formatPrice } = useCurrency();
  const still = useReducedMotion() ?? false;
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const running = playing && !held && !still;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setActive((now) => (now + 1) % HERO_SLIDES.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [active, running]);

  const pick = (index: number) => {
    setActive(index);
    setPlaying(false);
  };

  const selector = (
    <>
      {!still && (
        <button
          type="button"
          onClick={() => setPlaying((now) => !now)}
          aria-label={playing ? "Pause the slideshow" : "Play the slideshow"}
          className="flex w-11 shrink-0 items-center justify-center self-center rounded-full py-3 transition-colors hover:bg-white/10"
        >
          {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
        </button>
      )}
      <div role="group" aria-label="Choose a review" className="grid flex-1 grid-cols-4 gap-2 lg:gap-6">
        {HERO_SLIDES.map((slide, index) => {
          const on = index === active;
          return (
            <button
              key={slide.id}
              type="button"
              aria-pressed={on}
              aria-label={`${slide.by} on ${slide.painting}`}
              onClick={() => pick(index)}
              className={`relative flex min-h-[84px] items-center justify-center gap-3 py-3 text-left transition-opacity lg:justify-start ${on ? "" : "opacity-65 hover:opacity-100"}`}
            >
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] overflow-hidden">
                {on && <span key={`${active}-${running}`} className="block h-full bg-[#ffb3cf]" style={running ? { animation: `reviews-progress ${SLIDE_MS}ms linear both` } : undefined} />}
              </span>
              <Image src={slide.image} alt="" width={120} height={120} sizes="60px" className="h-[56px] w-[56px] shrink-0 rounded-[3px] object-cover object-top" />
              <span className="hidden text-[15px] leading-snug lg:block">
                <span className="block font-semibold">{slide.by.split(",")[0]}</span>
                {slide.painting}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );

  return (
    <section
      id="reviews-hero"
      className="relative overflow-hidden text-white transition-colors duration-1000 motion-reduce:transition-none"
      style={{ backgroundColor: HERO_SLIDES[active].wall }}
    >
      {/* Picture light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_46%_70%_at_50%_28%,rgba(255,244,220,0.34),transparent_72%)] lg:bg-[radial-gradient(ellipse_38%_80%_at_64%_30%,rgba(255,244,220,0.36),transparent_72%)]" />

      <div className="relative mx-auto grid max-w-[1376px] gap-x-10 px-4 pt-9 sm:px-6 md:px-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] lg:pt-14">
        <h1 className="text-balance font-display text-[37px] leading-[1.08] md:text-[60px] lg:self-end xl:text-[68px]">
          Artace Studio reviews from people who live with our paintings
        </h1>

        <div
          className="relative mt-7 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0"
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          <div className="grid">
            {HERO_SLIDES.map((slide, index) => {
              const on = index === active;
              const price = prices[slide.slug];
              return (
                <div
                  key={slide.id}
                  inert={!on}
                  aria-hidden={!on}
                  data-active={on}
                  className={`col-start-1 row-start-1 flex flex-col transition-opacity duration-700 motion-reduce:transition-none sm:grid sm:grid-cols-[1.35fr_1fr] sm:items-end sm:gap-6 lg:gap-8 ${on ? "opacity-100" : "opacity-0"}`}
                >
                  <div className="flex h-[300px] items-end justify-center sm:h-[420px] lg:h-[500px]">
                    <Image
                      src={slide.image}
                      alt={slide.alt}
                      width={slide.width}
                      height={slide.height}
                      priority={index === 0}
                      loading={index === 0 ? undefined : "eager"}
                      sizes="(max-width: 639px) 300px, 450px"
                      className={`max-h-full w-auto max-w-full rounded-[2px] shadow-[0_34px_50px_-18px_rgba(0,0,0,0.7),0_4px_10px_rgba(0,0,0,0.35)] transition-transform duration-1000 ease-out motion-reduce:transition-none ${on ? "scale-100" : "scale-[0.95]"}`}
                    />
                  </div>

                  <div className="relative z-10 -mt-9 px-1 sm:mt-0 sm:px-0">
                    <figure className="bg-[#ffb3cf] p-4 text-[#0d3b2e] shadow-[0_18px_30px_-14px_rgba(0,0,0,0.6)] sm:-ml-16 sm:p-6 lg:-ml-24 lg:p-7">
                      <blockquote className="font-display text-[22px] leading-[1.3] lg:text-[30px] lg:leading-[1.26]">
                        &ldquo;{slide.before}
                        <span className={`box-decoration-clone bg-[linear-gradient(#fff,#fff)] bg-no-repeat px-[0.08em] transition-[background-size] duration-700 motion-reduce:transition-none ${on ? "bg-[length:100%_100%] delay-500" : "bg-[length:0%_100%]"}`}>{slide.mark}</span>
                        {slide.after}&rdquo;
                      </blockquote>
                      <figcaption className="mt-3 text-[15px] leading-snug">
                        <span className="font-semibold">{slide.by}</span>
                        {slide.context && <span className="block">{slide.context}</span>}
                      </figcaption>
                    </figure>

                    {/* Gallery label */}
                    <Link
                      href={`/shop/${slide.slug}`}
                      className="app-press group mt-3 flex min-h-[64px] items-center justify-between gap-3 bg-white px-4 py-3 text-[#0d3b2e] shadow-[0_10px_20px_-10px_rgba(0,0,0,0.6)] sm:mt-4"
                    >
                      <span>
                        <span className="block text-[16px] font-semibold leading-tight">{slide.painting}</span>
                        <span className="mt-1 block text-[15px]">
                          {price?.price ? `${price.from ? "From " : ""}${formatPrice(price.price)}` : "See sizes and price"}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-semibold underline underline-offset-4">
                        View painting
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex items-stretch gap-2 lg:hidden">{selector}</div>
        </div>

        <div className="mt-6 pb-10 lg:mt-7 lg:pb-0 lg:self-start">
          <p className="max-w-[460px] text-[18px] leading-[1.6] text-white/90 md:text-[19px]">
            Read what buyers say about our handmade canvas paintings, custom orders and packaging. Then find one for your own wall.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-7">
            <Link href="/shop" className="app-press inline-flex min-h-[56px] items-center justify-center rounded-[12px] bg-[#ffb3cf] whitespace-nowrap px-7 lg:px-5 xl:px-7 text-[16px] font-semibold text-[#0d3b2e] transition-colors hover:bg-[#ffc9dd]">Shop paintings</Link>
            <a href="#reviews" className="app-press inline-flex min-h-[56px] items-center justify-center rounded-[12px] border border-white/60 whitespace-nowrap px-7 lg:px-5 xl:px-7 text-[16px] font-semibold transition-colors hover:bg-white/10">Read all {REVIEWS.length} reviews</a>
          </div>
        </div>
      </div>

      <div className="relative mt-12 hidden bg-black/30 lg:block">
        <div className="mx-auto flex max-w-[1376px] items-stretch gap-5 px-12 pr-44">
          {selector}
        </div>
      </div>

      <div className="relative bg-black/45">
        <ul className="mx-auto flex max-w-[1376px] flex-col gap-1.5 px-4 py-4 text-[15px] sm:px-6 md:flex-row md:justify-between md:gap-6 md:px-12">
          {FACTS.map((fact) => <li key={fact}>{fact}</li>)}
        </ul>
      </div>
    </section>
  );
}
