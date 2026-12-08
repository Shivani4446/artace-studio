import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import Reveal from "@/components/atelier/collection/Reveal";
import PrivateViewingForm from "@/components/atelier/collection/PrivateViewingForm";
import EnquireButton from "@/components/atelier/collection/EnquireButton";
import { ATELIER_PRICE_FLOOR_INR } from "@/lib/atelier";
import { getAtelierPieces, toRoman, type AtelierPiece } from "@/lib/atelier/collection";
import { getExchangeRates } from "@/lib/currency/rates";
import { formatConvertedPrice } from "@/lib/currency/convert";
import { CURRENCY_COOKIE_NAME, parseCurrencyCode } from "@/lib/currency/cookie";
import { buildSiteUrl, toAbsoluteImageUrl } from "@/lib/site";

export const runtime = "edge";
// Must be a literal: Next.js reads segment config statically at build time,
// so an imported constant fails the build. Keep in step with
// ATELIER_REVALIDATE_SECONDS in lib/atelier/collection.ts.
export const revalidate = 300;

const PAGE_PATH = "/atelier-collection";
const TITLE = "The Atelier | One-of-One Original Paintings | Artace Studio";
const DESCRIPTION =
  "The Atelier by Artace Studio: one-of-one original paintings from ₹1,00,000. Hand-painted, never printed or reproduced, with a Certificate of Authenticity. Request a private viewing.";

export async function generateMetadata(): Promise<Metadata> {
  const lead = (await getAtelierPieces().catch(() => []))[0];
  const image = toAbsoluteImageUrl(lead?.images[0]?.src);
  return {
    title: TITLE,
    description: DESCRIPTION,
    keywords: [
      "original paintings for sale India",
      "one of a kind original painting",
      "luxury original art India",
      "fine art for collectors",
      "hand-painted original oil painting",
      "investment art India",
      "Artace Atelier",
    ],
    alternates: { canonical: PAGE_PATH },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: PAGE_PATH,
      type: "website",
      images: [{ url: image, alt: lead?.title ?? "The Atelier by Artace Studio" }],
    },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [image] },
  };
}

const STANDARD = [
  {
    title: "One of one",
    body: "No prints, no editions, and no second version in another size or palette. The work on this page is the only one.",
  },
  {
    title: "Certificate of Authenticity",
    body: "Issued with every work, recording the piece and the artist who painted it.",
  },
  {
    title: "A documented work",
    body: "Each work's page records its medium, surface, year and provenance, so its history travels with it.",
  },
  {
    title: "Framing, considered",
    body: "A framing consultation is included. The studio arranges a frame and installation suited to the piece and to the room it will live in.",
  },
  {
    title: "Delivered with care",
    body: "Free delivery across India, and insured, white-glove shipping for collectors abroad.",
  },
];

const FAQS = [
  {
    question: "Is every Atelier painting an original?",
    answer:
      "Yes. Each work is a single original, painted by hand. It is never offered as a print and never painted again in another size or palette.",
  },
  {
    question: "How is authenticity documented?",
    answer:
      "Every work is issued with a Certificate of Authenticity. Its page also records the medium, surface, year and provenance, along with a certificate ID where one has been issued.",
  },
  {
    question: "Can I see a work in more detail before acquiring it?",
    answer:
      "Yes. Request a private viewing and the studio will arrange it around you, with a closer look at the surface, the brushwork and the scale of the work before you decide.",
  },
  {
    question: "How are works framed and delivered?",
    answer:
      "A framing consultation is included with every Atelier work. Delivery is free across India, and works travelling abroad are shipped insured, in secure, white-glove packaging.",
  },
  {
    question: "Can I commission an original for my collection?",
    answer:
      "Yes. Choose “A commissioned original” in the private viewing form and the studio will discuss subject, scale and timing with you directly.",
  },
  {
    question: "What happens when a work is acquired?",
    answer:
      "It is marked as acquired and stays in the Atelier archive, so its record remains. It is not reproduced or painted again.",
  },
];

const detailRows = (piece: AtelierPiece) =>
  (
    [
      ["Medium", piece.medium],
      ["Surface", piece.surface],
      ["Year", piece.year],
      ["Dimensions", piece.size],
      ["Provenance", piece.provenance],
      ["Certificate", piece.certificateId],
    ] as [string, string | undefined][]
  ).filter((row): row is [string, string] => Boolean(row[1]));

const Plate = ({
  piece,
  index,
  price,
}: {
  piece: AtelierPiece;
  index: number;
  price: string | null;
}) => {
  const [primary, detail] = piece.images;
  const reversed = index % 2 === 1;
  const rows = detailRows(piece);

  return (
    <article className="grid items-center gap-10 md:grid-cols-12 md:gap-12 lg:gap-20">
      <Reveal
        variant="fade"
        className={`md:col-span-7 ${reversed ? "md:order-2" : ""}`}
      >
        <Link
          href={`/shop/${piece.slug}`}
          className="atelier-plate group block bg-[#16140f] p-5 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)] sm:p-8 lg:p-12"
          aria-label={`View ${piece.title}`}
        >
          <div className="relative aspect-[4/5] overflow-hidden">
            {primary ? (
              <Image
                src={primary.src}
                alt={primary.alt}
                fill
                sizes="(max-width: 767px) 92vw, 56vw"
                className="atelier-plate-primary object-contain"
                priority={index === 0}
              />
            ) : null}
            {detail ? (
              <Image
                src={detail.src}
                alt={detail.alt}
                fill
                sizes="(max-width: 767px) 92vw, 56vw"
                className="atelier-plate-detail object-cover"
              />
            ) : null}
            {!piece.available && (
              <span className="absolute left-4 top-4 bg-[#0d0c0a]/80 px-3 py-1.5 text-[10px] uppercase tracking-[0.3em] text-[#f4efe6]/80 backdrop-blur-sm">
                Acquired
              </span>
            )}
          </div>
          {detail ? (
            <p className="mt-4 hidden text-center text-[10px] uppercase tracking-[0.3em] text-[#f4efe6]/35 transition-opacity duration-700 group-hover:opacity-0 md:block">
              Hover to see the detail
            </p>
          ) : null}
        </Link>
      </Reveal>

      <div className={`md:col-span-5 ${reversed ? "md:order-1" : ""}`}>
        <Reveal>
          <p className="font-display text-[15px] italic text-[#c9a961]">No. {toRoman(index + 1)}</p>
        </Reveal>
        <Reveal delay={120}>
          <h3 className="mt-4 font-display text-[34px] leading-[1.08] text-[#f4efe6] md:text-[44px]">
            {piece.title}
          </h3>
        </Reveal>
        {piece.artist && (
          <Reveal delay={200}>
            <p className="mt-4 text-[15px] text-[#f4efe6]/60">
              by{" "}
              <Link
                href={`/artists/${piece.artist.slug}`}
                className="text-[#f4efe6] underline decoration-[#f4efe6]/25 underline-offset-[6px] transition-colors hover:decoration-[#c9a961]"
              >
                {piece.artist.name}
              </Link>
            </p>
          </Reveal>
        )}
        <Reveal delay={260} variant="line" className="mt-8 h-px w-16 bg-[#c9a961]/70">
          <span />
        </Reveal>
        {piece.note && (
          <Reveal delay={320}>
            <p className="mt-8 font-display text-[18px] italic leading-[1.7] text-[#f4efe6]/75">
              {piece.note}
            </p>
          </Reveal>
        )}
        {rows.length > 0 && (
          <Reveal delay={380}>
            <dl className="mt-8 divide-y divide-[#f4efe6]/10 border-y border-[#f4efe6]/10">
              {rows.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[120px_1fr] gap-4 py-3 text-[14px]">
                  <dt className="text-[11px] uppercase tracking-[0.26em] text-[#f4efe6]/40">{label}</dt>
                  <dd className="text-[#f4efe6]/85">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
        <Reveal delay={440}>
          <div className="mt-10 flex items-baseline justify-between gap-6">
            {piece.available ? (
              <p className="font-display text-[28px] text-[#f4efe6]">{price ?? "Price on request"}</p>
            ) : (
              <p className="font-display text-[22px] italic text-[#f4efe6]/50">In a private collection</p>
            )}
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#f4efe6]/50">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${piece.available ? "bg-[#c9a961]" : "bg-[#f4efe6]/30"}`}
              />
              {piece.available ? "Available" : "Acquired"}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
            {piece.available ? (
              <Link
                href={`/shop/${piece.slug}`}
                className="group relative inline-flex min-h-[52px] items-center overflow-hidden border border-[#c9a961] px-8 text-[12px] uppercase tracking-[0.3em] text-[#f4efe6] transition-colors duration-700 hover:text-[#0d0c0a]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-left scale-x-0 bg-[#c9a961] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
                <span className="relative">Acquire this work</span>
              </Link>
            ) : null}
            <EnquireButton
              pieceId={piece.id}
              label={piece.available ? "Request a private viewing" : "Commission in this spirit"}
            />
          </div>
        </Reveal>
      </div>
    </article>
  );
};

const AtelierCollectionPage = async () => {
  const pieces = await getAtelierPieces();
  const currency = parseCurrencyCode((await cookies()).get(CURRENCY_COOKIE_NAME)?.value);
  const rates = await getExchangeRates();
  const price = (inr: number | null) => (inr === null ? null : formatConvertedPrice(inr, currency, rates));

  const lead = pieces.find((piece) => piece.available) ?? pieces[0];
  const availableCount = pieces.filter((piece) => piece.available).length;
  const pageUrl = buildSiteUrl(PAGE_PATH);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: "The Atelier | Artace Studio",
        description: DESCRIPTION,
        isPartOf: { "@id": `${buildSiteUrl("/")}#website` },
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#works`,
        numberOfItems: pieces.length,
        itemListElement: pieces.map((piece, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: piece.title,
            url: buildSiteUrl(`/shop/${piece.slug}`),
            image: piece.images[0] ? toAbsoluteImageUrl(piece.images[0].src) : undefined,
            ...(piece.priceInInr !== null
              ? {
                  offers: {
                    "@type": "Offer",
                    price: piece.priceInInr,
                    priceCurrency: "INR",
                    availability: piece.available
                      ? "https://schema.org/InStock"
                      : "https://schema.org/SoldOut",
                  },
                }
              : {}),
          },
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
          { "@type": "ListItem", position: 2, name: "The Atelier", item: pageUrl },
        ],
      },
    ],
  };

  return (
    <main className="atelier-page bg-[#0d0c0a] text-[#f4efe6] selection:bg-[#c9a961] selection:text-[#0d0c0a]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      {/* ------------------------------------------------------------ hero */}
      <section className="relative isolate flex min-h-[calc(100svh-90px)] items-end overflow-hidden">
        {lead?.images[0] && (
          // The work sits in the right of the frame (full-bleed behind a
          // heavier fade on mobile) so the title never covers its subject.
          <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-full overflow-hidden md:w-[64%] md:mask-[linear-gradient(to_right,transparent_0%,#000_28%)]">
            <Image
              src={lead.images[0].src}
              alt=""
              fill
              priority
              sizes="(max-width: 767px) 100vw, 64vw"
              className="atelier-hero-art object-cover object-[50%_20%] opacity-35 md:opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0d0c0a] via-[#0d0c0a]/40 to-transparent md:via-[#0d0c0a]/25" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_35%,transparent_0%,rgba(13,12,10,0.35)_60%,#0d0c0a_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0d0c0a] via-[#0d0c0a]/70 to-transparent" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-5 border border-[#c9a961]/20 md:inset-8" aria-hidden="true" />

        <div className="mx-auto w-full max-w-[1320px] px-8 pb-20 pt-40 md:px-16 md:pb-28">
          <Reveal>
            <p className="text-[11px] uppercase tracking-[0.42em] text-[#c9a961]">Artace Studio · The Atelier</p>
          </Reveal>
          <Reveal delay={180}>
            <h1 className="mt-8 font-display text-[64px] leading-[0.92] tracking-[-0.02em] sm:text-[96px] md:text-[120px]">
              The Atelier
            </h1>
          </Reveal>
          <Reveal delay={360}>
            <p className="mt-6 font-display text-[24px] italic leading-[1.3] text-[#f4efe6]/80 md:text-[34px]">
              Original paintings that exist <span className="atelier-gold-text">once</span>.
            </p>
          </Reveal>
          <Reveal delay={520}>
            <p className="mt-8 max-w-[560px] text-[16px] leading-[1.8] text-[#f4efe6]/65 md:text-[17px]">
              A private collection of one-of-one works by our artists, each painted by hand, never printed and
              never made again. Shown here for those who look closely.
            </p>
          </Reveal>
          <Reveal delay={680}>
            <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
              <a
                href="#works"
                className="group relative inline-flex min-h-[54px] items-center overflow-hidden border border-[#c9a961] px-9 text-[12px] uppercase tracking-[0.3em] transition-colors duration-700 hover:text-[#0d0c0a]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 origin-left scale-x-0 bg-[#c9a961] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
                <span className="relative">View the works</span>
              </a>
              <a
                href="#private-viewing"
                className="text-[12px] uppercase tracking-[0.3em] text-[#f4efe6]/75 underline decoration-[#c9a961]/50 underline-offset-[10px] transition-colors duration-500 hover:text-[#c9a961]"
              >
                Request a private viewing
              </a>
            </div>
          </Reveal>
          <Reveal delay={860} variant="fade">
            <dl className="mt-16 grid max-w-[760px] grid-cols-1 gap-6 border-t border-[#f4efe6]/12 pt-8 sm:grid-cols-3">
              {[
                ["Originals from", formatConvertedPrice(ATELIER_PRICE_FLOOR_INR, currency, rates)],
                ["Each work", "Exists once"],
                ["Accompanied by", "Certificate of Authenticity"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[10px] uppercase tracking-[0.32em] text-[#f4efe6]/40">{label}</dt>
                  <dd className="mt-2 font-display text-[19px] text-[#f4efe6]">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <a
          href="#principle"
          aria-label="Scroll to the collection"
          className="atelier-scroll-cue absolute bottom-10 right-10 hidden flex-col items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-[#f4efe6]/60 md:flex"
        >
          <span className="[writing-mode:vertical-rl]">Scroll</span>
          <span className="h-14 w-px bg-gradient-to-b from-[#c9a961] to-transparent" />
        </a>
      </section>

      {/* ------------------------------------------------------- principle */}
      <section id="principle" className="mx-auto max-w-[1100px] px-8 py-28 md:px-16 md:py-40">
        <Reveal>
          <p className="text-[11px] uppercase tracking-[0.42em] text-[#c9a961]">The principle</p>
        </Reveal>
        <Reveal delay={150}>
          <p className="mt-10 font-display text-[34px] leading-[1.25] text-[#f4efe6] md:text-[52px] md:leading-[1.18]">
            A painting enters the Atelier only if it can{" "}
            <em className="atelier-gold-text not-italic md:italic">never be repeated</em>.
          </p>
        </Reveal>
        <div className="mt-14 grid gap-10 md:grid-cols-2 md:gap-16">
          <Reveal delay={250}>
            <p className="text-[16px] leading-[1.9] text-[#f4efe6]/65">
              Every work here is a single original, painted by hand. It is not offered as a print. It is not
              re-made in another size or another palette. What you see is the only one there will ever be.
            </p>
          </Reveal>
          <Reveal delay={350}>
            <p className="text-[16px] leading-[1.9] text-[#f4efe6]/65">
              When a work is acquired, it is marked as such and stays in this archive, so its record remains.
              The Atelier grows slowly, one considered piece at a time, for collectors who would rather own one
              true thing than many easy ones.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------------------------------------- works */}
      <section id="works" className="scroll-mt-24 border-t border-[#f4efe6]/8 py-28 md:py-36">
        <div className="mx-auto max-w-[1320px] px-8 md:px-16">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <h2 className="font-display text-[44px] leading-none md:text-[72px]">
                The <span className="italic">Works</span>
              </h2>
            </Reveal>
            <Reveal delay={150}>
              <p className="text-[12px] uppercase tracking-[0.32em] text-[#f4efe6]/45">
                {pieces.length} {pieces.length === 1 ? "work" : "works"} · {availableCount} available
              </p>
            </Reveal>
          </div>
          <Reveal variant="line" delay={200} className="mt-10 h-px w-full bg-[#f4efe6]/12">
            <span />
          </Reveal>

          {pieces.length > 0 ? (
            <div className="mt-20 space-y-32 md:mt-28 md:space-y-44">
              {pieces.map((piece, index) => (
                <Plate key={piece.id} piece={piece} index={index} price={price(piece.priceInInr)} />
              ))}
            </div>
          ) : (
            <Reveal>
              <p className="mt-20 max-w-[560px] font-display text-[26px] italic leading-[1.4] text-[#f4efe6]/70">
                The next works are being prepared. Request a private viewing to hear about them first.
              </p>
            </Reveal>
          )}
        </div>
      </section>

      {/* -------------------------------------------------------- standard */}
      <section className="bg-[#f4efe6] py-28 text-[#1a1712] md:py-36">
        <div className="mx-auto grid max-w-[1320px] gap-16 px-8 md:grid-cols-12 md:px-16">
          <div className="md:col-span-4">
            <Reveal>
              <p className="text-[11px] uppercase tracking-[0.42em] text-[#9c7a3c]">The standard</p>
            </Reveal>
            <Reveal delay={150}>
              <h2 className="mt-8 font-display text-[40px] leading-[1.1] md:text-[52px]">
                What accompanies <span className="italic">every</span> work.
              </h2>
            </Reveal>
          </div>
          <ol className="md:col-span-8 md:col-start-6">
            {STANDARD.map((item, index) => (
              <Reveal
                as="li"
                key={item.title}
                delay={index * 110}
                className="grid grid-cols-[56px_1fr] gap-6 border-t border-[#1a1712]/15 py-8 last:border-b"
              >
                <span className="font-display text-[18px] italic text-[#9c7a3c]">{toRoman(index + 1)}</span>
                <div>
                  <h3 className="font-display text-[24px] leading-tight">{item.title}</h3>
                  <p className="mt-3 max-w-[520px] text-[15px] leading-[1.8] text-[#1a1712]/65">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------- private viewing */}
      <section id="private-viewing" className="scroll-mt-24 py-28 md:py-40">
        <div className="mx-auto grid max-w-[1320px] gap-16 px-8 md:grid-cols-12 md:px-16">
          <div className="md:col-span-5">
            <Reveal>
              <p className="text-[11px] uppercase tracking-[0.42em] text-[#c9a961]">Private viewing</p>
            </Reveal>
            <Reveal delay={150}>
              <h2 className="mt-8 font-display text-[40px] leading-[1.1] md:text-[56px]">
                See the work properly <span className="italic">before</span> you decide.
              </h2>
            </Reveal>
            <Reveal delay={260}>
              <p className="mt-8 text-[16px] leading-[1.9] text-[#f4efe6]/65">
                A screen flattens a painting. Ask for a private viewing and the studio will take you through
                the work closely: the surface and the brushwork, how the colour behaves in different light, how
                it reads at the size it will hang. We arrange it around you, over a video call or with
                additional detail photographs and measurements.
              </p>
            </Reveal>
            <Reveal delay={340}>
              <p className="mt-6 text-[16px] leading-[1.9] text-[#f4efe6]/65">
                The same form is the place to begin a commission.
              </p>
            </Reveal>
          </div>
          <Reveal delay={200} className="md:col-span-6 md:col-start-7">
            <PrivateViewingForm
              pieces={pieces.map(({ id, slug, title, available }) => ({ id, slug, title, available }))}
            />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------- faq */}
      <section className="border-t border-[#f4efe6]/8 py-28 md:py-36">
        <div className="mx-auto max-w-[900px] px-8 md:px-16">
          <Reveal>
            <h2 className="font-display text-[36px] leading-tight md:text-[48px]">
              For the <span className="italic">collector</span>
            </h2>
          </Reveal>
          <div className="mt-12">
            {FAQS.map((faq, index) => (
              <Reveal key={faq.question} delay={index * 80}>
                <details className="group border-t border-[#f4efe6]/12 py-7 last:border-b">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-8 font-display text-[20px] leading-snug text-[#f4efe6] md:text-[23px] [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-[22px] font-light text-[#c9a961] transition-transform duration-500 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-5 max-w-[680px] text-[16px] leading-[1.85] text-[#f4efe6]/65">{faq.answer}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- close */}
      <section className="relative overflow-hidden border-t border-[#c9a961]/20 py-28 text-center md:py-36">
        <Reveal>
          <p className="mx-auto max-w-[760px] px-8 font-display text-[30px] italic leading-[1.35] text-[#f4efe6]/85 md:text-[42px]">
            Own one true thing, rather than many easy ones.
          </p>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-6 text-[11px] uppercase tracking-[0.42em] text-[#c9a961]">The Atelier · Artace Studio</p>
        </Reveal>
        <Reveal delay={320}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
            <a
              href="#private-viewing"
              className="text-[12px] uppercase tracking-[0.3em] text-[#f4efe6] underline decoration-[#c9a961]/60 underline-offset-[10px] transition-colors hover:text-[#c9a961]"
            >
              Request a private viewing
            </a>
            <Link
              href="/shop"
              className="text-[12px] uppercase tracking-[0.3em] text-[#f4efe6]/50 transition-colors hover:text-[#f4efe6]"
            >
              Explore the wider studio
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
};

export default AtelierCollectionPage;
