import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import CareCalendar from "@/components/art-care/CareCalendar";
import DustyPainting from "@/components/art-care/DustyPainting";
import HangingSpot from "@/components/art-care/HangingSpot";
import { whatsappHref } from "@/components/rooms/filters";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { ARRIVAL, FAQS, MATERIALS } from "@/lib/art-care-content";
import { EMAIL } from "@/lib/contact/content";
import { generateFaqSchema } from "@/lib/schema/faq";
import { buildSiteUrl } from "@/lib/site";

const TITLE = "Art Care Guide: How to Clean, Hang & Protect Paintings in India | Artace Studio";
const DESCRIPTION =
  "How to look after a hand-painted canvas in India: cleaning it safely, where to hang it, monsoon damp, insects and framing, with a month-by-month care calendar.";
const URL = buildSiteUrl("/art-care");
const OG_IMAGE = buildSiteUrl("/art-care/og.webp");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "article", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Painting of white flowers beside a garden path" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Art Care Guide", item: URL },
      ],
    },
    generateFaqSchema(FAQS),
  ],
};

const h2 = "text-balance font-display text-[32px] leading-[1.1] md:text-[46px]";
const pad = "px-4 py-14 sm:px-6 md:px-12 md:py-24";

export default function ArtCarePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-white text-[#102636]">
        <section className="bg-[#cfe3ee] px-4 py-10 sm:px-6 md:px-12 md:py-16">
          <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[1fr_460px] lg:items-center lg:gap-20">
            <div>
              <h1 className="max-w-[620px] text-balance font-display text-[38px] leading-[1.05] md:text-[62px]">A painting needs very little care</h1>
              <p className="mt-5 max-w-[500px] text-[17px] leading-[1.6] md:text-[19px]">
                A soft, dry cloth once a month, a dry wall and some shade. This guide covers the rest, including the monsoon.
              </p>
              <nav aria-label="On this page" className="mt-8 max-w-[500px] border-t border-[#102636]/25">
                {[
                  ["#calendar", "What to do this month"],
                  ["#hang", "Where to hang it"],
                  ["#arrived", "When a new painting arrives"],
                  ["#framing", "Framing and glass"],
                  ["#problems", "Mould, tears or flaking paint"],
                ].map(([href, label]) => (
                  <a key={href} href={href} className="flex min-h-[50px] items-center border-b border-[#102636]/25 text-[17px] font-medium underline-offset-4 hover:underline">
                    {label}
                  </a>
                ))}
              </nav>
            </div>
            <DustyPainting />
          </div>
        </section>

        <section id="calendar" className={`scroll-mt-[95px] bg-[#102636] text-white md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={h2}>Your painting&apos;s year in India</h2>
            <p className="mt-4 max-w-[560px] text-[17px] leading-[1.6] text-white/85">Pick a month to see what it needs. Most months, it&apos;s one quick job.</p>
            <div className="mt-8 md:mt-10">
              <CareCalendar />
            </div>
          </div>
        </section>

        <section id="hang" className={`scroll-mt-[95px] bg-[#e9f0f3] md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={h2}>The wall matters more than the cloth</h2>
            <p className="mt-4 max-w-[560px] text-[17px] leading-[1.6] text-[#40525e]">Sun and damp do far more harm than dust. Try three places in this room.</p>
            <div className="mt-8 md:mt-10">
              <HangingSpot />
            </div>
          </div>
        </section>

        <section id="arrived" className={`scroll-mt-[95px] md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
            <div>
              <h2 className={h2}>The day it arrives</h2>
              <p className="mt-4 max-w-[400px] text-[17px] leading-[1.6] text-[#40525e]">
                Arrived damaged? Email photos to{" "}
                <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Damaged item, order number: ")}`} className="font-semibold text-[#102636] underline underline-offset-4">{EMAIL}</a>{" "}
                within 24 hours of delivery.
              </p>
            </div>
            <ol>
              {ARRIVAL.map(({ title, text }, index) => (
                <li key={title} className="grid grid-cols-[52px_1fr] border-t border-[#102636]/25 py-6 md:grid-cols-[80px_1fr]">
                  <span className="font-display text-[34px] leading-none text-[#d6541c] md:text-[44px]" aria-hidden="true">{index + 1}</span>
                  <div>
                    <h3 className="font-display text-[23px] leading-tight md:text-[26px]">{title}</h3>
                    <p className="mt-2 text-[16px] leading-[1.6] text-[#40525e]">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="framing" className={`scroll-mt-[95px] bg-[#ff8a4c] md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={h2}>Glass or no glass?</h2>
            <dl className="mt-8 md:mt-12">
              {MATERIALS.map(({ name, glass, text }) => (
                <div key={name} className="grid gap-x-10 gap-y-2 border-t border-[#102636]/40 py-6 md:grid-cols-[240px_1fr_1fr] md:items-baseline md:py-8">
                  <dt className="text-[17px] font-semibold">{name}</dt>
                  <dd className="font-display text-[28px] leading-[1.1] md:text-[36px]">{glass}</dd>
                  <dd className="text-[16px] leading-[1.6] md:text-[17px]">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="problems" className={`scroll-mt-[95px] md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto grid max-w-[1200px] gap-6 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:gap-20">
            <h2 className="max-w-[640px] text-balance font-display text-[36px] leading-[1.08] md:text-[60px]">Mould, a tear or flaking paint? Don&apos;t touch it</h2>
            <div>
              <p className="text-[17px] leading-[1.65] text-[#40525e]">
                Home repairs usually make it worse. Take it to a professional art conservator or restorer. If you bought it from us and aren&apos;t sure what you&apos;re seeing, send us a photo first.
              </p>
              <a
                href={whatsappHref("Hi Artace Studio, I have a question about caring for my painting. Here's a photo: ")}
                target="_blank"
                rel="noopener noreferrer"
                className="app-press mt-6 inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-[#102636] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-black max-sm:w-full"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Send a photo on WhatsApp
              </a>
            </div>
          </div>
        </section>

        <section className={`bg-[#e9f0f3] ${pad}`}>
          <div className="mx-auto grid max-w-[1200px] gap-6 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
            <div>
              <h2 className={h2}>Quick answers</h2>
              <p className="mt-4 max-w-[360px] text-[16px] leading-[1.65] text-[#40525e]">
                Looking for something new to look after?{" "}
                <Link href="/shop" className="font-semibold text-[#102636] underline underline-offset-4">Shop paintings</Link> or{" "}
                <Link href="/custom-portraits" className="font-semibold text-[#102636] underline underline-offset-4">order a portrait</Link>.
              </p>
            </div>
            <div>
              {FAQS.map(({ question, answer }) => (
                <details key={question} className="group border-b border-[#102636]/25">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                    <h3>{question}</h3>
                    <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="max-w-[580px] pb-6 text-[16px] leading-[1.65] text-[#40525e]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
