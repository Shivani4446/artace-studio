import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import Reveal from "@/components/atelier/collection/Reveal";
import Seal from "@/components/atelier/collection/Seal";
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

const PROMISES = [
  "One of one",
  "Painted by hand",
  "Certificate of Authenticity",
  "Private viewings",
  "Framing consultation",
  "Insured white-glove delivery",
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

/** Small uppercase gold label with a hairline before it. */
const Eyebrow = ({ children, tone = "gold" }: { children: string; tone?: "gold" | "bronze" }) => (
  <p
    className={`flex items-center gap-4 text-[11px] uppercase tracking-[0.42em] ${
      tone === "gold" ? "text-[#c9a961]" : "text-[#9c7a3c]"
    }`}
  >
    <span aria-hidden="true" className="h-px w-10 bg-current opacity-60" />
    {children}
  </p>
);

/** A gilt-framed work: thin gold frame, dark mat, the painting. */
const GiltFrame = ({
  src,
  alt,
  sizes,
  priority = false,
  fit = "contain",
  className = "",
  children,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  fit?: "contain" | "cover";
  className?: string;
  children?: React.ReactNode;
}) => (
  <div className={`atelier-frame ${className}`}>
    <div className="atelier-frame-mat">
      <div className="relative h-full w-full overflow-hidden">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={`atelier-frame-art ${fit === "cover" ? "object-cover" : "object-contain"}`}
        />
        {children}
      </div>
    </div>
  </div>
);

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
  const numeral = toRoman(index + 1);

  return (
    <article className="grid items-center gap-14 md:grid-cols-12 md:gap-12 lg:gap-20">
      <Reveal variant="fade" className={`relative md:col-span-7 ${reversed ? "md:order-2" : ""}`}>
        {/* Gallery lighting: a warm pool of light falls on the wall. */}
        <div aria-hidden="true" className="atelier-spot pointer-events-none absolute -inset-x-10 -top-24 bottom-0" />
        <Link href={`/shop/${piece.slug}`} aria-label={`View ${piece.title}`} className="atelier-plate group relative block">
          {primary ? (
            <GiltFrame
              src={primary.src}
              alt={primary.alt}
              sizes="(max-width: 767px) 92vw, 56vw"
              priority={index === 0}
              className="aspect-[4/5]"
            >
              {!piece.available && (
                <span className="absolute left-4 top-4 bg-[#0d0c0a]/80 px-3 py-1.5 text-[10px] uppercase tracking-[0.3em] text-[#f4efe6]/80 backdrop-blur-sm">
                  Acquired
                </span>
              )}
            </GiltFrame>
          ) : null}
        </Link>
        {detail ? (
          // A second view hung beside the work, overlapping its frame.
          <Reveal
            delay={300}
            className={`absolute -bottom-10 w-[38%] max-w-[260px] md:-bottom-14 ${
              reversed ? "-left-2 md:-left-10" : "-right-2 md:-right-10"
            }`}
          >
            <figure>
              <GiltFrame src={detail.src} alt={detail.alt} sizes="(max-width: 767px) 36vw, 260px" fit="cover" className="aspect-square shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]" />
              <figcaption className="mt-3 text-center text-[10px] uppercase tracking-[0.34em] text-[#f4efe6]/45">
                Detail
              </figcaption>
            </figure>
          </Reveal>
        ) : null}
      </Reveal>

      <div className={`relative md:col-span-5 ${reversed ? "md:order-1" : ""}`}>
        <span
          aria-hidden="true"
          className="atelier-numeral pointer-events-none absolute -top-16 right-0 select-none font-display text-[150px] leading-none md:-top-24 md:text-[220px]"
        >
          {numeral}
        </span>
        <Reveal>
          <p className="font-display text-[15px] italic text-[#c9a961]">No. {numeral}</p>
        </Reveal>
        <Reveal delay={120}>
          <h3 className="mt-4 font-display text-[36px] leading-[1.05] text-[#f4efe6] md:text-[50px]">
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
        <Reveal delay={260} variant="line" className="atelier-rule mt-8 h-px w-20">
          <span />
        </Reveal>
        {piece.note && (
          <Reveal delay={320}>
            <p className="mt-8 font-display text-[18px] italic leading-[1.7] text-[#f4efe6]/75">{piece.note}</p>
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
          <div className="mt-10 flex items-end justify-between gap-6">
            {piece.available ? (
              <div>
                <p className="text-[10px] uppercase tracking-[0.32em] text-[#f4efe6]/40">Acquisition</p>
                <p className="atelier-gold-text mt-2 font-display text-[32px] leading-none">{price ?? "Price on request"}</p>
              </div>
            ) : (
              <p className="font-display text-[22px] italic text-[#f4efe6]/50">In a private collection</p>
            )}
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.28em] text-[#f4efe6]/55">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${piece.available ? "atelier-pulse bg-[#c9a961]" : "bg-[#f4efe6]/30"}`}
              />
              {piece.available ? "Available" : "Acquired"}
            </p>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            {piece.available ? (
              <Link href={`/shop/${piece.slug}`} className="atelier-btn-gold">
                Acquire this work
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
  const leadImage = lead?.images[0];
  const leadIndex = lead ? pieces.indexOf(lead) : 0;
  // The principle section hangs two works side by side: the lead and the next.
  const companion = pieces.find((piece) => piece !== lead && piece.images[0]);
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
    <main className="atelier-page relative bg-[#0b0a08] text-[#f4efe6] selection:bg-[#c9a961] selection:text-[#0d0c0a]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div aria-hidden="true" className="atelier-grain" />

      {/* ------------------------------------------------------------ hero */}
      <section className="relative isolate overflow-hidden">
        {leadImage && (
          // Ambient wash: the lead work, blurred into the room's light.
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <Image
              src={leadImage.src}
              alt=""
              fill
              priority
              sizes="100vw"
              className="atelier-hero-ambient scale-125 object-cover opacity-30 blur-3xl"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,transparent_0%,rgba(11,10,8,0.55)_55%,#0b0a08_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b0a08] to-transparent" />
          </div>
        )}
        <div aria-hidden="true" className="atelier-aurora -z-10" />

        <div className="mx-auto grid min-h-[100svh] w-full max-w-[1360px] items-center gap-14 px-6 pb-20 pt-28 sm:px-8 md:grid-cols-12 md:gap-10 md:px-12 md:pb-24 md:pt-36 lg:px-16">
          <div className="md:col-span-6 lg:col-span-6">
            <Reveal>
              <Eyebrow>Artace Studio · Private collection</Eyebrow>
            </Reveal>
            <Reveal delay={160}>
              <h1 className="mt-8 font-display leading-[0.9] tracking-[-0.02em]">
                <span className="block text-[26px] italic text-[#f4efe6]/70 md:text-[34px]">The</span>
                <span className="atelier-gold-shine block text-[76px] sm:text-[110px] lg:text-[132px]">Atelier</span>
              </h1>
            </Reveal>
            <Reveal delay={320}>
              <p className="mt-6 font-display text-[23px] italic leading-[1.3] text-[#f4efe6]/85 md:text-[30px]">
                Original paintings that exist <span className="atelier-gold-text">once</span>.
              </p>
            </Reveal>
            <Reveal delay={460}>
              <p className="mt-7 max-w-[520px] text-[16px] leading-[1.85] text-[#f4efe6]/62 md:text-[17px]">
                A private collection of one-of-one works by our artists, each painted by hand, never printed and
                never made again. Shown here for those who look closely.
              </p>
            </Reveal>
            <Reveal delay={600}>
              <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-6">
                <a href="#works" className="atelier-btn-gold">
                  View the works
                </a>
                <a href="#private-viewing" className="atelier-link">
                  Request a private viewing
                </a>
              </div>
            </Reveal>
            <Reveal delay={760} variant="fade">
              <dl className="mt-14 grid max-w-[620px] grid-cols-3 gap-4 border-t border-[#c9a961]/20 pt-7">
                {[
                  ["Originals from", formatConvertedPrice(ATELIER_PRICE_FLOOR_INR, currency, rates)],
                  ["Each work", "Exists once"],
                  ["With", "Certificate"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[9px] uppercase tracking-[0.3em] text-[#f4efe6]/40 sm:text-[10px]">{label}</dt>
                    <dd className="mt-2 font-display text-[16px] text-[#f4efe6] sm:text-[19px]">{value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          {lead && leadImage && (
            <div className="relative md:col-span-6 lg:col-span-5 lg:col-start-8">
              <div aria-hidden="true" className="atelier-spot atelier-spot-strong pointer-events-none absolute -inset-x-16 -top-32 bottom-10" />
              <Reveal variant="fade" delay={200}>
                <Link href={`/shop/${lead.slug}`} aria-label={`View ${lead.title}`} className="atelier-plate atelier-hero-frame group block">
                  <GiltFrame
                    src={leadImage.src}
                    alt={leadImage.alt}
                    sizes="(max-width: 767px) 88vw, 40vw"
                    priority
                    fit="cover"
                    className="aspect-[4/5]"
                  />
                </Link>
              </Reveal>
              <Reveal delay={520}>
                {/* Museum label. */}
                <div className="mx-auto mt-6 flex max-w-[360px] items-center justify-between gap-6 border-t border-[#c9a961]/25 pt-4">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[17px] text-[#f4efe6]">{lead.title}</p>
                    {lead.artist && <p className="mt-1 text-[12px] text-[#f4efe6]/50">{lead.artist.name}</p>}
                  </div>
                  <p className="shrink-0 font-display text-[14px] italic text-[#c9a961]">No. {toRoman(leadIndex + 1)}</p>
                </div>
              </Reveal>
              {/* Pressed into the frame's corner, like a gallery stamp. */}
              <div className="absolute -right-8 -top-10 hidden rounded-full bg-[#0b0a08]/85 p-1.5 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.9)] backdrop-blur-sm lg:block">
                <Seal id="hero" className="w-[112px]" />
              </div>
            </div>
          )}
        </div>

        <a
          href="#principle"
          aria-label="Scroll to the collection"
          className="atelier-scroll-cue absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-[#f4efe6]/60 md:flex"
        >
          Scroll
          <span className="h-12 w-px bg-gradient-to-b from-[#c9a961] to-transparent" />
        </a>
      </section>

      {/* -------------------------------------------------------- promises */}
      <div className="relative overflow-hidden border-y border-[#c9a961]/20 bg-[#0e0d0a] py-5" aria-label="What every Atelier work carries">
        <div className="atelier-marquee flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 ? "true" : undefined} className="flex shrink-0 items-center">
              {PROMISES.map((promise) => (
                <li key={promise} className="flex items-center whitespace-nowrap px-8 font-display text-[18px] italic text-[#f4efe6]/70 md:text-[21px]">
                  {promise}
                  <span aria-hidden="true" className="ml-16 text-[10px] not-italic text-[#c9a961]">
                    ◆
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------- principle */}
      <section id="principle" className="relative mx-auto max-w-[1360px] px-6 py-28 sm:px-8 md:px-12 md:py-40 lg:px-16">
        <div className="grid items-center gap-20 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-6">
            <Reveal>
              <Eyebrow>The principle</Eyebrow>
            </Reveal>
            <Reveal delay={150}>
              <p className="mt-10 font-display text-[34px] leading-[1.22] text-[#f4efe6] md:text-[48px] md:leading-[1.15]">
                A painting enters the Atelier only if it can{" "}
                <em className="atelier-gold-text not-italic md:italic">never be repeated</em>.
              </p>
            </Reveal>
            <Reveal delay={250}>
              <p className="mt-10 text-[16px] leading-[1.9] text-[#f4efe6]/62">
                Every work here is a single original, painted by hand. It is not offered as a print. It is not
                re-made in another size or another palette. What you see is the only one there will ever be.
              </p>
            </Reveal>
            <Reveal delay={350}>
              <p className="mt-6 text-[16px] leading-[1.9] text-[#f4efe6]/62">
                When a work is acquired, it is marked as such and stays in this archive, so its record remains.
                The Atelier grows slowly, one considered piece at a time, for collectors who would rather own one
                true thing than many easy ones.
              </p>
            </Reveal>
          </div>

          {/* Two works hung salon-style: one high, one lower and overlapping. */}
          {lead && leadImage && (
            <div className="relative mx-auto h-[440px] w-full max-w-[520px] md:col-span-6 md:h-[600px] md:max-w-none">
              <div aria-hidden="true" className="atelier-spot pointer-events-none absolute -inset-x-10 -top-20 bottom-0" />
              <Reveal variant="fade" className="absolute left-0 top-0 w-[62%]">
                <GiltFrame src={(lead.images[1] ?? leadImage).src} alt={(lead.images[1] ?? leadImage).alt} sizes="(max-width: 767px) 60vw, 30vw" fit="cover" className="aspect-[3/4]" />
              </Reveal>
              {companion?.images[0] && (
                <Reveal variant="fade" delay={250} className="absolute bottom-0 right-0 w-[52%]">
                  <GiltFrame
                    src={companion.images[0].src}
                    alt={companion.images[0].alt}
                    sizes="(max-width: 767px) 50vw, 26vw"
                    fit="cover"
                    className="aspect-[4/5] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)]"
                  />
                </Reveal>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ----------------------------------------------------------- works */}
      <section id="works" className="relative scroll-mt-28 py-28 md:py-36">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9a961]/40 to-transparent" />
        <div className="mx-auto max-w-[1360px] px-6 sm:px-8 md:px-12 lg:px-16">
          <div className="flex flex-col items-center text-center">
            <Reveal>
              <Eyebrow>The collection</Eyebrow>
            </Reveal>
            <Reveal delay={120}>
              <h2 className="mt-8 font-display text-[52px] leading-none md:text-[88px]">
                The <span className="atelier-gold-text italic">Works</span>
              </h2>
            </Reveal>
            <Reveal delay={220}>
              <p className="mt-6 text-[12px] uppercase tracking-[0.32em] text-[#f4efe6]/45">
                {pieces.length} {pieces.length === 1 ? "work" : "works"} · {availableCount} available
              </p>
            </Reveal>
          </div>

          {pieces.length > 0 ? (
            <div className="mt-24 space-y-40 md:mt-32 md:space-y-52">
              {pieces.map((piece, index) => (
                <Plate key={piece.id} piece={piece} index={index} price={price(piece.priceInInr)} />
              ))}
            </div>
          ) : (
            <Reveal>
              <p className="mx-auto mt-20 max-w-[560px] text-center font-display text-[26px] italic leading-[1.4] text-[#f4efe6]/70">
                The next works are being prepared. Request a private viewing to hear about them first.
              </p>
            </Reveal>
          )}
        </div>
      </section>

      {/* -------------------------------------------------------- standard */}
      <section className="atelier-ivory relative overflow-hidden py-28 text-[#1a1712] md:py-36">
        <div className="mx-auto grid max-w-[1360px] gap-16 px-6 sm:px-8 md:grid-cols-12 md:px-12 lg:px-16">
          <div className="md:col-span-4">
            <div className="md:sticky md:top-32">
              <Reveal>
                <Eyebrow tone="bronze">The standard</Eyebrow>
              </Reveal>
              <Reveal delay={150}>
                <h2 className="mt-8 font-display text-[40px] leading-[1.08] md:text-[54px]">
                  What accompanies <span className="italic text-[#9c7a3c]">every</span> work.
                </h2>
              </Reveal>
              <Reveal delay={260} variant="fade">
                <Seal id="standard" className="mt-12 w-[150px] md:w-[180px]" />
              </Reveal>
            </div>
          </div>
          <ol className="md:col-span-7 md:col-start-6">
            {STANDARD.map((item, index) => (
              <Reveal
                as="li"
                key={item.title}
                delay={index * 110}
                className="group grid grid-cols-[64px_1fr] gap-6 border-t border-[#1a1712]/15 py-9 last:border-b"
              >
                <span className="font-display text-[22px] italic text-[#9c7a3c]">{toRoman(index + 1)}</span>
                <div>
                  <h3 className="font-display text-[26px] leading-tight transition-colors duration-500 group-hover:text-[#9c7a3c]">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-[540px] text-[15px] leading-[1.8] text-[#1a1712]/65">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------- private viewing */}
      <section id="private-viewing" className="relative isolate scroll-mt-28 overflow-hidden py-28 md:py-40">
        {leadImage && (
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <Image src={leadImage.src} alt="" fill sizes="100vw" className="scale-110 object-cover opacity-25 blur-2xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a08] via-[#0b0a08]/70 to-[#0b0a08]" />
          </div>
        )}
        <div className="mx-auto grid max-w-[1360px] items-start gap-16 px-6 sm:px-8 md:grid-cols-12 md:px-12 lg:px-16">
          <div className="md:col-span-5">
            <Reveal>
              <Eyebrow>Private viewing</Eyebrow>
            </Reveal>
            <Reveal delay={150}>
              <h2 className="mt-8 font-display text-[40px] leading-[1.08] md:text-[58px]">
                See the work properly <span className="atelier-gold-text italic">before</span> you decide.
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
          <Reveal delay={200} className="md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7">
            <div className="atelier-glass-card p-7 sm:p-10 md:p-12">
              <PrivateViewingForm
                pieces={pieces.map(({ id, slug, title, available }) => ({ id, slug, title, available }))}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------- faq */}
      <section className="relative py-28 md:py-36">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9a961]/30 to-transparent" />
        <div className="mx-auto max-w-[920px] px-6 sm:px-8 md:px-16">
          <Reveal>
            <h2 className="text-center font-display text-[38px] leading-tight md:text-[52px]">
              For the <span className="atelier-gold-text italic">collector</span>
            </h2>
          </Reveal>
          <div className="mt-14">
            {FAQS.map((faq, index) => (
              <Reveal key={faq.question} delay={index * 80}>
                <details className="group border-t border-[#f4efe6]/12 py-7 last:border-b">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-8 font-display text-[20px] leading-snug text-[#f4efe6] transition-colors duration-500 hover:text-[#e9d29a] md:text-[23px] [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#c9a961]/40 text-[18px] font-light text-[#c9a961] transition-transform duration-500 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-5 max-w-[700px] text-[16px] leading-[1.85] text-[#f4efe6]/65">{faq.answer}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- close */}
      <section className="relative isolate overflow-hidden border-t border-[#c9a961]/20 py-32 text-center md:py-44">
        <div aria-hidden="true" className="atelier-aurora atelier-aurora-low -z-10" />
        <Reveal variant="fade">
          <Seal id="close" className="mx-auto w-[110px] md:w-[130px]" />
        </Reveal>
        <Reveal delay={150}>
          <p className="mx-auto mt-12 max-w-[820px] px-8 font-display text-[32px] italic leading-[1.3] text-[#f4efe6]/90 md:text-[50px]">
            Own one <span className="atelier-gold-text">true thing</span>, rather than many easy ones.
          </p>
        </Reveal>
        <Reveal delay={300}>
          <div className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
            <a href="#private-viewing" className="atelier-btn-gold">
              Request a private viewing
            </a>
            <Link href="/shop" className="atelier-link text-[#f4efe6]/55">
              Explore the wider studio
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
};

export default AtelierCollectionPage;
