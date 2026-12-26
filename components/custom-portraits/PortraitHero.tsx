"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowDown, Camera, Check, Star } from "lucide-react";
import { PORTRAIT_WORKS } from "@/lib/custom-portraits/gallery";
import PaintedCanvas from "./PaintedCanvas";
import PhotoPicker from "./PhotoPicker";
import { NextDeadlineLine } from "./OccasionDeadlines";
import { scrollToEstimator, usePortraitOrder } from "./PortraitOrderProvider";

// One of each upright type; the family portrait is landscape and would lose people in this frame.
const FEATURED = ["couple-engagement", "single-gentleman", "baby-yellow"].flatMap((name) =>
  PORTRAIT_WORKS.filter((work) => work.src.includes(name))
);
const REPAINT_EVERY_MS = 6500;

const primaryButton =
  "app-press inline-flex min-h-[54px] items-center justify-center gap-2.5 whitespace-nowrap rounded-[12px] bg-[#fbf6ec] px-4 max-sm:flex-1 sm:px-7 text-[16px] font-semibold text-[#2c1215] transition-colors hover:bg-white";

export default function PortraitHero() {
  const { photos, photoError } = usePortraitOrder();
  const photo = photos[0] ?? null;
  const [shown, setShown] = useState({ index: 0, previous: null as number | null });
  const [autoplay, setAutoplay] = useState(true);
  const work = FEATURED[shown.index];

  const paint = (index: number) =>
    setShown((current) => (current.index === index ? current : { index, previous: current.index }));

  // Paint each portrait over the last, once through and back to the first.
  // Stops for good when the visitor picks one, adds a photo, or prefers reduced motion.
  useEffect(() => {
    if (!autoplay || photo) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (shown.index === 0 && shown.previous !== null) return;
    const timer = window.setTimeout(() => paint((shown.index + 1) % FEATURED.length), REPAINT_EVERY_MS);
    return () => window.clearTimeout(timer);
  }, [autoplay, photo, shown]);

  return (
    <section
      id="portrait-hero"
      className="relative overflow-hidden bg-[#4a2024] bg-[radial-gradient(70%_80%_at_74%_30%,#8a4a42_0%,#5f2b2d_45%,#431c20_100%)] text-[#fbf6ec]"
    >
      <div className="mx-auto grid max-w-[1440px] gap-x-16 px-4 pb-12 pt-9 sm:px-6 md:px-12 md:py-16 lg:grid-cols-[1.08fr_0.92fr] lg:grid-rows-[1fr_auto_auto_1fr]">
        <div className="lg:row-start-2">
          <h1 className="max-w-[640px] font-display text-[36px] leading-[1.1] md:text-[56px]">
            Custom portrait paintings, made by hand from your photo
          </h1>
          <p className="mt-5 max-w-[540px] text-[17px] leading-[1.6] text-[#fbf6ec]/85 md:text-[19px]">
            Add a photo of someone you love. See your price straight away, and start with just 10%.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {photo ? (
              <button type="button" onClick={scrollToEstimator} className={primaryButton}>
                Choose size and see price
                <ArrowDown className="h-[18px] w-[18px]" />
              </button>
            ) : (
              <>
                <PhotoPicker className={primaryButton}>
                  <Camera className="h-[18px] w-[18px]" />
                  Add your photo
                </PhotoPicker>
                <button
                  type="button"
                  onClick={scrollToEstimator}
                  className="app-press inline-flex min-h-[54px] items-center justify-center rounded-[12px] border border-[#fbf6ec]/35 px-5 max-sm:flex-1 sm:px-7 text-[16px] font-medium transition-colors hover:border-[#fbf6ec] hover:bg-[#fbf6ec]/10"
                >
                  See prices
                </button>
              </>
            )}
          </div>
          {photoError && (
            <p role="alert" className="mt-4 max-w-[480px] text-[15px] text-[#ffd0b8]">
              {photoError}
            </p>
          )}

        </div>

        <div className="mt-10 lg:col-start-1 lg:row-start-3 lg:mt-7">
          <ul className=" flex flex-col gap-2.5 text-[15px] text-[#fbf6ec]/85">
            {[
              "From ₹4,000, with free delivery in India",
              "Full deposit refund if you don't go ahead after seeing the concept",
            ].map((text) => (
              <li key={text} className="flex items-start gap-2.5">
                <Check className="mt-[3px] h-4 w-4 shrink-0 text-[#eab658]" strokeWidth={2.5} />
                {text}
              </li>
            ))}
            <NextDeadlineLine />
          </ul>

          <dl className="mt-9 grid max-w-[540px] grid-cols-3 gap-4 border-t border-[#fbf6ec]/20 pt-6">
            {[
              { value: "20,000+", label: "collectors worldwide" },
              { value: "5.0", label: "on Google", star: true },
              { value: "4.5", label: "on Trustpilot", star: true },
            ].map(({ value, label, star }) => (
              <div key={label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-[13px] leading-snug text-[#fbf6ec]/75 md:text-[14px]">{label}</dt>
                <dd className="flex items-center gap-1.5 font-display text-[24px] leading-none md:text-[30px]">
                  {value}
                  {star && <Star className="h-4 w-4 fill-[#eab658] text-[#eab658]" aria-hidden="true" />}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative row-start-2 mx-auto mt-9 w-full max-w-[340px] pb-6 sm:max-w-[420px] lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:max-w-[460px] lg:self-center lg:pb-10">
          {/* Dark wood frame with a gold inner line, like the studio's own framing */}
          <div className="bg-[linear-gradient(135deg,#3d2519,#1d100b_60%)] p-[18px] shadow-[0_40px_70px_-18px_rgba(0,0,0,0.65),0_8px_18px_rgba(0,0,0,0.35)] md:p-[22px]">
            <div className="border-2 border-[#c79a4b] shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]">
              <div className="aspect-[4/5]">
                <PaintedCanvas
                  key={photo?.id ?? work.src}
                  src={photo?.preview ?? work.src}
                  under={photo || shown.previous === null ? null : FEATURED[shown.previous].src}
                  align="xMidYMin"
                  alt={photo ? "Your photo, previewed on canvas" : work.alt}
                />
              </div>
            </div>
          </div>

          <div className="ml-[124px] mt-5 sm:ml-[172px] lg:ml-[132px]">
            <p className="w-fit max-w-[250px] bg-[#fbf6ec] px-4 py-3 text-[13px] leading-snug text-[#4d4038] shadow-[0_6px_14px_rgba(0,0,0,0.3)]">
              <span className="block font-display text-[15px] text-[#1f1f1f]">
                {photo ? "Your photo" : work.title}
              </span>
              {photo
                ? "A preview. Your artist paints the real one by hand."
                : work.artist
                  ? `Painted by ${work.artist} from a photo`
                  : "Painted by hand from a photo"}
            </p>
          </div>

          {!photo && (
            <div role="group" aria-label="Portraits on the easel" className="ml-[118px] mt-3 flex gap-1 sm:ml-[166px] lg:ml-[126px]">
              {FEATURED.map((item, index) => (
                <button
                  key={item.src}
                  type="button"
                  aria-label={`Show the ${item.title.toLowerCase()}`}
                  aria-pressed={index === shown.index}
                  onClick={() => {
                    setAutoplay(false);
                    paint(index);
                  }}
                  className="p-1.5"
                >
                  <span
                    className={`relative block h-11 w-11 overflow-hidden border-2 transition-[border-color,opacity] ${
                      index === shown.index ? "border-[#eab658]" : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <Image src={item.src} alt="" fill sizes="44px" className="object-cover" style={{ objectPosition: item.focus }} />
                  </span>
                </button>
              ))}
            </div>
          )}

          {!photo && (
            <PhotoPicker className="group absolute bottom-0 left-0 block w-[112px] -rotate-6 bg-white p-2 pb-3 shadow-[0_16px_30px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:-translate-y-1.5 hover:-rotate-3 motion-reduce:transition-none sm:w-[150px] lg:-left-10">
              <span className="flex aspect-square flex-col items-center justify-center bg-[#eadfce] text-[#6d4a3a] transition-colors group-hover:bg-[#e3d3bb]">
                <Camera className="h-7 w-7" strokeWidth={1.5} />
              </span>
              <span className="mt-2.5 block text-center text-[13px] font-medium text-[#2c1215]">Your photo here</span>
            </PhotoPicker>
          )}
        </div>
      </div>
    </section>
  );
}
