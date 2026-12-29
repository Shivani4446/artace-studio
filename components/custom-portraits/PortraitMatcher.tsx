"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, Check, Info } from "lucide-react";
import { SAMPLE_BY_TYPE } from "@/lib/custom-portraits/gallery";
import {
  BUDGET_OPTIONS,
  PLACE_OPTIONS,
  WHO_OPTIONS,
  formatInches,
  matchPortrait,
  type BudgetId,
  type PlaceId,
  type SizeOption,
  type WhoId,
} from "@/lib/custom-portraits/sizes";
import { scrollToEstimator, trackPortrait, usePortraitOrder } from "./PortraitOrderProvider";

const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;
const sizeLabel = ({ width, height }: SizeOption) => `${width}" x ${height}"`;

type QuestionProps<T extends string> = {
  legend: string;
  options: Array<{ id: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
};

function Question<T extends string>({ legend, options, value, onChange }: QuestionProps<T>) {
  return (
    <fieldset>
      <legend className="font-display text-[19px] text-[#1f1f1f] md:text-[21px]">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === value}
            onClick={() => onChange(option.id)}
            className={`app-press min-h-[44px] rounded-full border px-4 text-[14px] font-medium transition-colors ${
              option.id === value
                ? "border-[#1f1f1f] bg-[#1f1f1f] text-white"
                : "border-black/20 bg-white text-[#313131] hover:border-black/50"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Three questions in, one recommended size out, with the reasons and the
 * trade-offs. The answer updates live, so there is no submit step.
 */
export default function PortraitMatcher() {
  const { setPortraitType, setSize, discount } = usePortraitOrder();
  const [who, setWho] = useState<WhoId>("two");
  const [place, setPlace] = useState<PlaceId>("bedroom");
  const [budget, setBudget] = useState<BudgetId>("any");

  const { type, pick, smaller, larger, reasons, caution } = matchPortrait(who, place, budget, discount?.percent);
  const sample = SAMPLE_BY_TYPE[type];

  const use = (option: SizeOption) => {
    setPortraitType(type);
    setSize(option.width, option.height);
    trackPortrait("match_used", { type, size: `${option.width}x${option.height}`, place, budget });
    scrollToEstimator();
  };

  return (
    <section id="portrait-match" className="bg-[#eadfce] px-4 py-14 sm:px-6 md:px-12 md:py-20">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="font-display text-[30px] leading-[1.1] text-[#1f1f1f] md:text-[44px]">
            Not sure what size to get?
          </h2>
          <p className="mt-3 max-w-[480px] text-[16px] leading-[1.65] text-[#594d42] md:text-[17px]">
            Answer three quick questions. We&apos;ll suggest a size and show how big the faces will be.
          </p>
          <div className="mt-8 flex flex-col gap-7">
            <Question legend="Who's in it?" options={WHO_OPTIONS} value={who} onChange={setWho} />
            <Question legend="Where will it go?" options={PLACE_OPTIONS} value={place} onChange={setPlace} />
            <Question legend="What feels comfortable to spend?" options={BUDGET_OPTIONS} value={budget} onChange={setBudget} />
          </div>
        </div>

        <div className="rounded-[24px] bg-white p-5 md:p-8">
          <div aria-live="polite">
            <div className="flex items-center gap-5">
              {/* Fixed box; the canvas inside takes the suggested shape. */}
              <div className="flex h-[116px] w-[116px] shrink-0 items-center justify-center md:h-[140px] md:w-[140px]">
                <span
                  className="relative block max-h-full max-w-full overflow-hidden shadow-[4px_8px_16px_rgba(60,35,15,0.35)]"
                  style={{
                    aspectRatio: pick.width / pick.height,
                    ...(pick.width >= pick.height ? { width: "100%" } : { height: "100%" }),
                  }}
                >
                  <Image src={sample.src} alt="" fill sizes="140px" className="object-cover" style={{ objectPosition: sample.focus }} />
                </span>
              </div>
              <div>
                <h3 className="text-[15px] text-[#595959]">We suggest</h3>
                <p className="mt-0.5 text-[30px] font-semibold leading-tight text-[#1f1f1f] md:text-[36px]">{sizeLabel(pick)}</p>
                <p className="mt-1.5 text-[16px] text-[#1f1f1f]">
                  {rupees(pick.estimate.estimatedPrice)} in total
                  <span className="block text-[#595959]">{rupees(pick.estimate.depositAmount)} to start today</span>
                </p>
              </div>
            </div>
            <ul className="mt-6 flex flex-col gap-2.5 text-[15px] leading-relaxed text-[#313131]">
              {reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#126849]" strokeWidth={2.5} aria-hidden="true" />
                  {reason}
                </li>
              ))}
              {caution && (
                <li className="flex items-start gap-2.5 text-[#8a4020]">
                  <Info className="mt-1 h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                  {caution}
                </li>
              )}
            </ul>
          </div>

          <button
            type="button"
            onClick={() => use(pick)}
            className="app-press mt-6 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#1a1a1a] px-5 text-[16px] font-medium text-white transition-colors hover:bg-black"
          >
            Use this size
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { option: smaller, label: "Spend less" },
              { option: larger, label: "Go bigger" },
            ].map(
              ({ option, label }) =>
                option && (
                  <button
                    key={label}
                    type="button"
                    onClick={() => use(option)}
                    className="app-press rounded-[14px] border border-black/15 px-4 py-3 text-left transition-colors hover:border-black/50"
                  >
                    <span className="block text-[13px] text-[#595959]">{label}</span>
                    <span className="mt-0.5 flex items-baseline justify-between gap-2 text-[15px] font-semibold text-[#1f1f1f]">
                      {sizeLabel(option)}
                      <span>{rupees(option.estimate.estimatedPrice)}</span>
                    </span>
                    <span className="mt-0.5 block text-[13px] text-[#595959]">Faces about {formatInches(option.faceInches)}</span>
                  </button>
                )
            )}
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-[#6b655c]">
            Face sizes are estimates for a head-and-shoulders portrait. Full-length poses make faces smaller.
          </p>
        </div>
      </div>
    </section>
  );
}
