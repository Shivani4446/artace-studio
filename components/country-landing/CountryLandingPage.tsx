import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Home,
  Package,
  Paintbrush,
  Star,
} from "lucide-react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import Reveal from "@/components/atelier/collection/Reveal";
import FAQSection from "@/components/seo/FAQSection";
import AdoptCountryCurrency from "@/components/country-landing/AdoptCountryCurrency";
import {
  COUNTRIES,
  COUNTRY_HREFLANGS,
  COUNTRY_ORDER,
  COUNTRY_REVIEWS,
  type CountryCode,
  type CountryConfig,
} from "@/lib/country-landing/countries";
import { getCountryProducts, type CountryProduct } from "@/lib/country-landing/products";
import { getExchangeRates } from "@/lib/currency/rates";
import { formatConvertedPrice } from "@/lib/currency/convert";
import { buildSiteUrl, toAbsoluteImageUrl } from "@/lib/site";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

const WHATSAPP_NUMBER = "919657609102";

const flagSrc = (code: CountryCode) => `/country/flags/${code}.svg`;
const landmarkSrc = (code: CountryCode) => `/country/landmarks/${code}.svg`;

export const buildCountryMetadata = (code: CountryCode): Metadata => {
  const c = COUNTRIES[code];
  const image = buildSiteUrl(landmarkSrc(code));
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: {
      canonical: c.path,
      // Regional variants of one page: each lists itself and the others
      // (Google's hreflang requirement), so they don't compete as duplicates.
      languages: COUNTRY_HREFLANGS,
    },
    openGraph: {
      title: c.metaTitle,
      description: c.metaDescription,
      url: c.path,
      type: "website",
      images: [{ url: image, width: 400, height: 500, alt: `${c.landmark.name}, ${c.landmark.place}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: c.metaTitle,
      description: c.metaDescription,
      images: [image],
    },
  };
};

const Flag = ({ code, className = "h-4 w-6" }: { code: CountryCode; className?: string }) => (
  <Image
    src={flagSrc(code)}
    alt={`Flag of ${COUNTRIES[code].label}`}
    width={60}
    height={30}
    className={`${className} shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]`}
  />
);

const Stars = ({ rating }: { rating: number }) => (
  <span className="flex gap-0.5 text-[#E0A526]" aria-label={`${rating} out of 5`}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star key={i} className={`h-4 w-4 ${i < Math.round(rating) ? "fill-current" : "opacity-30"}`} />
    ))}
  </span>
);

/** Rotating "postmark": hand-painted in Pune, shipped to <city>. */
const Postmark = ({ c }: { c: CountryConfig }) => (
  <div className="relative h-[118px] w-[118px] rounded-full bg-[#fbf8f3] shadow-[0_18px_40px_-18px_rgba(40,25,10,0.5)] md:h-[132px] md:w-[132px]">
    <svg viewBox="0 0 120 120" className="country-stamp-ring absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <path id={`postmark-${c.code}`} d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke={c.accent} strokeWidth="1" strokeDasharray="2 3" />
      {/* textLength spreads the words evenly round the whole ring (2πr ≈ 276),
          whatever the city's length, so the ends never overlap. */}
      <text fontSize="8.2" fill="#3a342c" style={{ textTransform: "uppercase" }}>
        <textPath href={`#postmark-${c.code}`} textLength={272} lengthAdjust="spacing">
          {`Hand-painted in Pune · Shipped to ${c.city} · `}
        </textPath>
      </text>
    </svg>
    <div className="absolute inset-0 flex items-center justify-center">
      <Flag code={c.code} className="h-6 w-9" />
    </div>
  </div>
);

const ProductCard = ({
  product,
  price,
  index,
}: {
  product: CountryProduct;
  price: string | null;
  index: number;
}) => (
  <Reveal as="li" delay={(index % 4) * 80} className="group relative flex flex-col">
    <Link href={`/shop/${product.slug}`} aria-label={`View ${product.name}`} className="absolute inset-0 z-10" />
    <div className="relative mb-4 aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-[#e7e0d4]">
      <Image
        src={product.image}
        alt={product.imageAlt}
        fill
        sizes="(max-width: 767px) 50vw, (max-width: 1200px) 33vw, 25vw"
        className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
      />
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#3a342c]">
        Original
      </span>
    </div>
    <h3 className="font-display text-[16px] leading-snug text-[#1f1b16] sm:text-[19px]">{product.name}</h3>
    <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      {price ? <span className="text-[16px] font-semibold text-[#1f1b16] sm:text-[17px]">{price}</span> : null}
      <span className="text-[12px] text-[#7a7064] sm:text-[13px]">Ships rolled · 1–2 weeks</span>
    </div>
    <div className="relative z-20 mt-4">
      <AddToCartButton
        id={product.id}
        woocommerceProductId={product.id}
        title={product.name}
        image={product.image}
        subtitle="Original painting"
        price={product.priceInInr ?? undefined}
      />
    </div>
  </Reveal>
);

export default async function CountryLandingPage({ code }: { code: CountryCode }) {
  const c = COUNTRIES[code];
  const [products, rates] = await Promise.all([getCountryProducts(c.products), getExchangeRates()]);

  // Without live rates, prices fall back to INR: say so rather than label
  // rupee figures as local currency.
  const shownCurrency = rates ? c.currency : "INR";
  const price = (inr: number | null) => (inr === null ? null : formatConvertedPrice(inr, c.currency, rates));
  const priced = products.filter((p) => p.priceInInr !== null);
  const fromPrice = priced.length ? price(Math.min(...priced.map((p) => p.priceInInr as number))) : null;
  const featured = products[0];

  const reviews = [
    ...COUNTRY_REVIEWS.filter((r) => c.featuredReviewIds?.includes(r.id)),
    ...COUNTRY_REVIEWS.filter((r) => !c.featuredReviewIds?.includes(r.id)),
  ];
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Artace Studio, I'm in ${c.name} and would like help choosing a painting for my wall.`
  )}`;

  const pageUrl = buildSiteUrl(c.path);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: c.metaTitle,
        description: c.metaDescription,
        inLanguage: c.hreflang,
        isPartOf: { "@id": `${buildSiteUrl("/")}#website` },
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#itemlist`,
        numberOfItems: products.length,
        itemListElement: products.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: buildSiteUrl(`/shop/${p.slug}`),
          name: p.name,
          image: toAbsoluteImageUrl(p.image),
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: c.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
          { "@type": "ListItem", position: 2, name: c.label, item: pageUrl },
        ],
      },
    ],
  };

  const marquee = [
    `Prices in ${shownCurrency}`,
    "DHL & FedEx · 1–2 weeks",
    "Certificate of Authenticity",
    "4.9 average rating",
    "Card & PayPal accepted",
    "100% hand-painted",
    `Delivered across ${c.name}`,
  ];

  const journey = [
    { icon: Paintbrush, title: "Painted by hand", text: "An artist in our Pune studio paints your canvas, layer by layer. No prints, ever." },
    { icon: BadgeCheck, title: "Checked and certified", text: "Every original is inspected and sent with a Certificate of Authenticity." },
    { icon: Package, title: "Rolled and shipped", text: "Your canvas is rolled into a protective tube and sent by DHL or FedEx." },
    { icon: Home, title: `On your wall in ${c.city}`, text: "Delivered in 1–2 weeks. Have it stretched and framed locally, then hang it." },
  ];

  return (
    <main className="country-page bg-[#fbf8f3] text-[#2a2622]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <AdoptCountryCurrency currency={c.currency} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#f4eee4]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full opacity-[0.14] blur-3xl"
          style={{ background: c.accent }}
        />
        <div className="relative mx-auto grid max-w-[1440px] gap-14 px-6 pb-24 pt-10 md:px-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16 lg:pb-28 lg:pt-16">
          <div>
            <Reveal variant="fade">
              <p className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-black/10 bg-white/70 px-3.5 py-1.5 text-[12px] font-medium text-[#3a342c] sm:text-[13px]">
                <Flag code={c.code} />
                Delivering to {c.label}
                <span className="hidden text-[#b3a99b] sm:inline">·</span>
                <span className="hidden sm:inline">Prices in {shownCurrency}</span>
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-6 font-display text-[40px] leading-[1.04] text-[#1f1b16] sm:text-[52px] md:text-[66px]">
                {c.h1}
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-4 font-display text-[22px] italic leading-snug md:text-[28px]" style={{ color: c.accent }}>
                {c.tagline}
              </p>
              <p className="mt-5 max-w-[560px] text-[16px] leading-[1.7] text-[#5a5148] md:text-[18px]">{c.intro}</p>
            </Reveal>
            <Reveal delay={240}>
              <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <Link
                  href="#collection"
                  className="inline-flex items-center justify-center gap-3 rounded-full bg-[#1f1b16] px-8 py-4 text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5"
                >
                  Shop paintings in {shownCurrency}
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/custom-order"
                  className="inline-flex items-center justify-center gap-2 border-b border-[#1f1b16]/40 pb-1 text-[16px] font-medium text-[#1f1b16] transition-colors hover:border-[#1f1b16]"
                >
                  Commission a painting
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={320}>
              <dl className="mt-10 grid max-w-[600px] grid-cols-3 gap-4 border-t border-black/10 pt-6">
                <div>
                  <dt className="text-[12px] uppercase tracking-[0.14em] text-[#8a8174]">Originals from</dt>
                  <dd className="mt-1 font-display text-[22px] text-[#1f1b16] md:text-[26px]">{fromPrice ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-[12px] uppercase tracking-[0.14em] text-[#8a8174]">Rated</dt>
                  <dd className="mt-1 flex items-center gap-1.5 font-display text-[22px] text-[#1f1b16] md:text-[26px]">
                    4.9 <Star className="h-5 w-5 fill-[#E0A526] text-[#E0A526]" />
                  </dd>
                </div>
                <div>
                  <dt className="text-[12px] uppercase tracking-[0.14em] text-[#8a8174]">Collectors</dt>
                  <dd className="mt-1 font-display text-[22px] text-[#1f1b16] md:text-[26px]">20,000+</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <Reveal variant="fade" delay={120} className="relative mx-auto w-full max-w-[480px] lg:mr-0">
            <figure className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-b-[28px] rounded-t-[999px] shadow-[0_50px_90px_-40px_rgba(60,40,20,0.55)] ring-1 ring-black/5">
                <Image
                  src={landmarkSrc(c.code)}
                  alt={`Illustration of the ${c.landmark.name}, ${c.landmark.place}`}
                  fill
                  priority
                  sizes="(max-width: 1023px) 90vw, 480px"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 hidden text-right sm:block text-[12px] uppercase tracking-[0.18em] text-[#8a8174]">
                {c.landmark.name} · {c.landmark.place}
              </figcaption>
            </figure>
            <div className="absolute -right-3 -top-4 md:-right-10">
              <Postmark c={c} />
            </div>
            {featured ? (
              <Link
                href={`/shop/${featured.slug}`}
                className="country-float absolute -bottom-12 -left-2 flex w-[230px] items-center gap-3 rounded-2xl bg-white p-2.5 pr-4 shadow-[0_24px_50px_-20px_rgba(40,25,10,0.45)] ring-1 ring-black/5 sm:-left-10 sm:w-[260px]"
              >
                <span className="relative h-[72px] w-[60px] shrink-0 overflow-hidden rounded-xl bg-[#e7e0d4]">
                  <Image src={featured.image} alt={featured.imageAlt} fill sizes="60px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-medium uppercase tracking-[0.16em]" style={{ color: c.accent }}>
                    Ready to ship
                  </span>
                  <span className="mt-0.5 block truncate font-display text-[15px] text-[#1f1b16]">{featured.name}</span>
                  {price(featured.priceInInr) ? (
                    <span className="block text-[14px] font-semibold text-[#1f1b16]">{price(featured.priceInInr)}</span>
                  ) : null}
                </span>
              </Link>
            ) : null}
          </Reveal>
        </div>
      </section>

      {/* Trust marquee */}
      <section aria-label="Why buy from Artace Studio" className="overflow-hidden bg-[#1f1b16] py-4 text-[#f3ece0]">
        <div className="country-marquee flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
              {marquee.map((item) => (
                <li key={item} className="flex items-center whitespace-nowrap px-6 text-[13px] uppercase tracking-[0.2em]">
                  <span className="mr-6 h-1 w-1 rounded-full" style={{ background: c.accent }} />
                  {item}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* Collection */}
      <section id="collection" className="scroll-mt-28 py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <p className="text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: c.accent }}>
                Hand-painted originals
              </p>
              <h2 className="mt-3 flex items-center gap-4 font-display text-[32px] leading-[1.1] text-[#1f1b16] md:text-[48px]">
                {c.products.heading}
                <Flag code={c.code} className="h-6 w-9 md:h-7 md:w-[42px]" />
              </h2>
              <p className="mt-3 max-w-[620px] text-[15px] leading-[1.7] text-[#5a5148] md:text-[17px]">
                {rates
                  ? `Priced in ${c.currencyName} at today's exchange rate. Checkout is processed securely in Indian rupees; your bank converts at its own rate.`
                  : "Prices are shown in Indian rupees right now; your bank converts at checkout."}
              </p>
            </Reveal>
            <Link
              href={c.products.viewAllHref}
              className="inline-flex shrink-0 items-center gap-2 text-[15px] font-medium text-[#1f1b16] underline decoration-[#1f1b16]/30 underline-offset-[6px] hover:decoration-[#1f1b16]"
            >
              View all paintings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {products.length > 0 ? (
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:mt-14 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14">
              {products.map((product, i) => (
                <ProductCard key={product.id} product={product} price={price(product.priceInInr)} index={i} />
              ))}
            </ul>
          ) : (
            <div className="mt-10 rounded-2xl border border-black/10 bg-white p-8 text-center text-[#5a5148]">
              The collection is being refreshed. Browse the{" "}
              <Link href="/shop" className="text-[#1f1b16] underline">
                full shop
              </Link>{" "}
              or{" "}
              <Link href="/custom-order" className="text-[#1f1b16] underline">
                commission a painting
              </Link>
              .
            </div>
          )}
        </div>
      </section>

      {/* Local homes */}
      <section className="bg-[#f4eee4] py-16 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-6 md:px-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-32 lg:self-start">
            <p className="flex items-center gap-2.5 text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: c.accent }}>
              <Flag code={c.code} className="h-3.5 w-5" />
              Made for homes in {c.name}
            </p>
            <h2 className="mt-4 font-display text-[32px] leading-[1.1] text-[#1f1b16] md:text-[46px]">{c.homesHeading}</h2>
            <p className="mt-4 text-[16px] leading-[1.7] text-[#5a5148] md:text-[18px]">{c.homesIntro}</p>
            <div className="mt-8 rounded-2xl border-l-4 bg-white p-6 shadow-[0_20px_40px_-30px_rgba(40,25,10,0.4)]" style={{ borderColor: c.accent }}>
              <p className="font-display text-[19px] text-[#1f1b16]">{c.lightNote.title}</p>
              <p className="mt-2 text-[15px] leading-[1.7] text-[#5a5148]">{c.lightNote.text}</p>
            </div>
          </Reveal>
          <ol className="grid gap-5">
            {c.homes.map((home, i) => (
              <Reveal as="li" key={home.title} delay={i * 90}>
                <article className="group grid gap-4 rounded-[22px] bg-white p-6 ring-1 ring-black/5 transition-shadow hover:shadow-[0_30px_60px_-35px_rgba(40,25,10,0.45)] sm:grid-cols-[64px_1fr] md:p-8">
                  <span className="font-display text-[40px] leading-none" style={{ color: c.accent }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-[22px] leading-snug text-[#1f1b16] md:text-[26px]">{home.title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.75] text-[#5a5148] md:text-[16px]">{home.text}</p>
                    <Link
                      href={home.link.href}
                      className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1f1b16] underline decoration-[#1f1b16]/25 underline-offset-[5px] group-hover:decoration-[#1f1b16]"
                    >
                      {home.link.label}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Journey: Pune to <city> */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Reveal className="mx-auto max-w-[760px] text-center">
            <p className="text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: c.accent }}>
              Studio to doorstep
            </p>
            <h2 className="mt-3 font-display text-[32px] leading-[1.1] text-[#1f1b16] md:text-[46px]">
              From Pune to {c.city}
            </h2>
          </Reveal>
          <div className="relative mt-12 md:mt-16">
            <div
              aria-hidden="true"
              className="absolute left-[12.5%] right-[12.5%] top-7 hidden border-t-2 border-dashed lg:block"
              style={{ borderColor: `${c.accent}55` }}
            />
            <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {journey.map((step, i) => {
                const Icon = step.icon;
                return (
                  <Reveal as="li" key={step.title} delay={i * 120} className="text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fbf8f3] ring-1 ring-black/10">
                      {i === journey.length - 1 ? <Flag code={c.code} className="h-5 w-[30px]" /> : <Icon className="h-6 w-6" style={{ color: c.accent }} />}
                    </span>
                    <h3 className="mt-5 font-display text-[21px] text-[#1f1b16]">{step.title}</h3>
                    <p className="mx-auto mt-2 max-w-[260px] text-[15px] leading-[1.7] text-[#5a5148]">{step.text}</p>
                  </Reveal>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-[#f4eee4] py-16 md:py-24">
        <div className="mx-auto max-w-[1440px] px-6 md:px-12">
          <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: c.accent }}>
                Real reviews
              </p>
              <h2 className="mt-3 font-display text-[32px] leading-[1.1] text-[#1f1b16] md:text-[46px]">
                Loved by collectors worldwide
              </h2>
            </div>
            <p className="flex items-center gap-3 text-[15px] text-[#5a5148]">
              <Stars rating={5} />
              4.9 average · 20,000+ collectors served
            </p>
          </Reveal>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {reviews.map((review, i) => (
              <Reveal as="li" key={review.id} delay={i * 90}>
                <figure className="flex h-full flex-col rounded-[22px] bg-white p-7 ring-1 ring-black/5">
                  <Stars rating={review.rating} />
                  <blockquote className="mt-5 flex-1 font-display text-[19px] leading-[1.5] text-[#2a2622]">
                    &ldquo;{review.text}&rdquo;
                  </blockquote>
                  <figcaption className="mt-6 border-t border-black/10 pt-5">
                    <span className="block font-medium text-[#1f1b16]">{review.authorName}</span>
                    <span className="mt-0.5 block text-[14px] text-[#7a7064]">{review.location}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Commission */}
      <section className="relative overflow-hidden bg-[#1f1b16] py-16 text-[#f3ece0] md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[420px] rounded-full opacity-25 blur-3xl"
          style={{ background: c.accent }}
        />
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-6 md:px-12 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal>
            <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-[#f3ece0]/60">Made to order</p>
            <h2 className="mt-3 font-display text-[32px] leading-[1.1] md:text-[50px]">
              A painting made for your wall in {c.city}
            </h2>
            <p className="mt-5 max-w-[620px] text-[16px] leading-[1.7] text-[#f3ece0]/75 md:text-[18px]">
              Share your wall size, your colours and what you love. An artist paints a one-of-a-kind canvas for your
              space, and you see progress at every stage before it ships to {c.name}.
            </p>
          </Reveal>
          <Reveal delay={120} className="flex flex-col gap-4 sm:flex-row lg:flex-col lg:items-end">
            <Link
              href="/custom-order"
              className="inline-flex items-center justify-center gap-3 rounded-full bg-[#f3ece0] px-8 py-4 text-[16px] font-medium text-[#1f1b16] transition-transform hover:-translate-y-0.5"
            >
              Start a commission
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[#f3ece0]/30 px-8 py-4 text-[16px] font-medium transition-colors hover:bg-[#f3ece0]/10"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Send us a photo of your wall
            </a>
          </Reveal>
        </div>
      </section>

      <FAQSection
        id={`${c.code}-faqs`}
        eyebrow="Questions before you buy"
        title={`Buying original art in ${c.name}`}
        intro={`Shipping, customs, currency and framing: what collectors in ${c.name} ask us most.`}
        items={c.faqs}
      />

      {/* Closing */}
      <section className="py-16 md:py-24">
        <Reveal className="mx-auto max-w-[860px] px-6 text-center md:px-12">
          <Flag code={c.code} className="mx-auto h-8 w-12" />
          <h2 className="mt-6 font-display text-[34px] leading-[1.1] text-[#1f1b16] md:text-[54px]">
            An original for your home in {c.name}
          </h2>
          <p className="mx-auto mt-4 max-w-[560px] text-[16px] leading-[1.7] text-[#5a5148] md:text-[18px]">
            Hand-painted, certified and delivered in 1–2 weeks, priced in {c.currencyName}.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link
              href="#collection"
              className="inline-flex items-center justify-center gap-3 rounded-full bg-[#1f1b16] px-8 py-4 text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5"
            >
              Shop the collection
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/custom-order"
              className="inline-flex items-center justify-center rounded-full border border-[#1f1b16]/25 px-8 py-4 text-[16px] font-medium text-[#1f1b16] transition-colors hover:bg-[#1f1b16]/5"
            >
              Commission a painting
            </Link>
          </div>
        </Reveal>
        <nav aria-label="Other countries we deliver to" className="mx-auto mt-16 max-w-[1100px] border-t border-black/10 px-6 pt-8 md:px-12">
          <p className="text-center text-[12px] uppercase tracking-[0.2em] text-[#8a8174]">We also deliver to</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-3">
            {COUNTRY_ORDER.filter((other) => other !== c.code).map((other) => (
              <li key={other}>
                <Link
                  href={COUNTRIES[other].path}
                  className="inline-flex items-center gap-2.5 rounded-full border border-black/10 bg-white px-4 py-2 text-[14px] text-[#3a342c] transition-colors hover:border-black/30"
                >
                  <Flag code={other} />
                  {COUNTRIES[other].label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </main>
  );
}
