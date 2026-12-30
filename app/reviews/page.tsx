import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import ReturnChecker from "@/components/reviews/ReturnChecker";
import ReviewWall from "@/components/reviews/ReviewWall";
import { FAQS, GANESHA, GOOGLE_READ_URL, GOOGLE_WRITE_URL, REVIEWS, SHANKAR_MAHARAJ, TRUSTPILOT_URL } from "@/lib/reviews/content";
import { fetchProductsBySlugs } from "@/lib/rooms";
import { buildSiteUrl } from "@/lib/site";

export const revalidate = 300;

const TITLE = "Artace Studio Reviews | What Customers Say About Our Paintings";
const DESCRIPTION =
  "Read Artace Studio reviews in customers' own words: painting quality, packaging, custom orders and price. Check if your order can be returned, too.";
const URL = buildSiteUrl("/reviews");
const OG_IMAGE = buildSiteUrl("/reviews/og.webp");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Artace Studio reviews, word for word" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

// No Review or AggregateRating markup: Google doesn't allow a business to mark
// up reviews of itself that it picked.
const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "@id": `${URL}#webpage`, url: URL, name: "Artace Studio reviews", description: DESCRIPTION, about: { "@id": `${buildSiteUrl("/")}#organization` } },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Reviews", item: URL },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
    },
  ],
};

const h2 = "text-balance font-display text-[34px] leading-[1.08] md:text-[56px]";
const pad = "px-4 py-16 sm:px-6 md:px-12 md:py-28";

const PROFILES = [
  { name: "Google", href: GOOGLE_READ_URL, logo: "/google-logo.png", width: 40, height: 40, size: "h-9 w-9" },
  { name: "Trustpilot", href: TRUSTPILOT_URL, logo: "/trustpilot-logo.svg", width: 130, height: 32, size: "h-8 w-auto" },
];

const PROMPTS = [
  "Which painting did you buy, and where does it hang?",
  "What did you notice first when you unpacked it?",
  "What would you tell a friend who's thinking of ordering?",
];

const review = (id: string) => REVIEWS.find((item) => item.id === id)!;

export default async function ReviewsPage() {
  const products = new Map((await fetchProductsBySlugs([GANESHA.slug, SHANKAR_MAHARAJ.slug])).map((product) => [product.slug, product]));
  const hung = [
    { ...GANESHA, by: "Neelam Desai", quote: "The detail and strokes really are finest", tilt: "-rotate-2" },
    { ...SHANKAR_MAHARAJ, by: "Ritesh Patil", quote: "Great work by the artist", tilt: "rotate-2" },
  ].flatMap((item) => {
    const image = products.get(item.slug)?.image;
    return image && review(item.slug === GANESHA.slug ? "neelam" : "ritesh").text.includes(item.quote) ? [{ ...item, image }] : [];
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-white text-[#0d3b2e]">
        <section id="reviews-hero" className="overflow-hidden bg-[#0d3b2e] px-4 pb-16 pt-12 text-white sm:px-6 md:px-12 md:pb-24 md:pt-20">
          <div className="mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
            <div>
              <h1 className="font-display text-[46px] leading-[1.06] md:text-[76px] xl:text-[88px]">
                Artace Studio reviews, <span className="whitespace-nowrap text-[#ffb3cf]">word for word</span>
              </h1>
              <p className="mt-6 max-w-[480px] text-[18px] leading-[1.6] text-white/85 md:text-[20px]">
                Buying a painting from a photo takes some trust. Here&apos;s what customers wrote about theirs.
              </p>
              <a href="#reviews" className="app-press mt-8 inline-flex min-h-[56px] items-center justify-center rounded-[12px] bg-[#ffb3cf] px-7 text-[16px] font-semibold text-[#0d3b2e] transition-colors hover:bg-[#ffc9dd] max-sm:w-full">Read the reviews</a>
            </div>
            <ul className="grid grid-cols-2 items-end gap-4 sm:gap-7">
              {hung.map(({ slug, name, image, by, quote, tilt }, index) => (
                <li key={slug} className="rooms-rise" style={{ animationDelay: `${150 + index * 150}ms` }}>
                  <Link href={`/shop/${slug}`} className="group block">
                    <Image src={image} alt={`${name} painting`} width={700} height={1000} priority sizes="(max-width: 1023px) 46vw, 310px" className="h-auto max-h-[520px] w-full rounded-[3px] object-cover shadow-[0_30px_50px_-20px_rgba(0,0,0,0.65)] transition-transform duration-500 group-hover:-translate-y-1.5" />
                    <span className={`relative z-10 -mt-7 block bg-[#ffb3cf] p-3.5 text-[#0d3b2e] shadow-[0_12px_24px_-10px_rgba(0,0,0,0.5)] sm:mx-3 sm:p-5 ${tilt}`}>
                      <span className="block font-display text-[18px] leading-[1.25] sm:text-[23px]">&ldquo;{quote}&rdquo;</span>
                      <span className="mt-2 block text-[14px]">{by}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="reviews" className={`scroll-mt-[95px] md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[760px]`}>What are you unsure about?</h2>
            <p className="mt-5 max-w-[600px] text-[18px] leading-[1.65] text-[#3f564c]">Pick a question and we&apos;ll mark the lines that answer it.</p>
            <div className="mt-10 md:mt-16"><ReviewWall /></div>
          </div>
        </section>

        <section className={`bg-[#e9f1ed] ${pad}`}>
          <div className="mx-auto max-w-[1280px] lg:grid lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20">
            <div>
              <h2 className={h2}>Now read the ones we didn&apos;t pick</h2>
              <p className="mt-5 max-w-[500px] text-[18px] leading-[1.65] text-[#3f564c]">We chose the reviews above. On Google and Trustpilot, customers post for themselves.</p>
            </div>
            <ul className="mt-10 border-y border-[#0d3b2e]/25 lg:mt-0">
              {PROFILES.map(({ name, href, logo, width, height, size }) => (
                <li key={name} className="border-b border-[#0d3b2e]/25 last:border-0">
                  <a href={href} target="_blank" rel="noopener noreferrer" className="group flex min-h-[104px] items-center gap-5 md:min-h-[128px]">
                    <span className="flex w-[104px] shrink-0 items-center sm:w-[140px]"><Image src={logo} alt="" width={width} height={height} unoptimized className={size} /></span>
                    <span className="flex-1 text-[18px] font-semibold leading-snug md:text-[21px]">Read us on {name}</span>
                    <ArrowUpRight className="h-6 w-6 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="returns" className={`scroll-mt-[95px] bg-[#0d3b2e] text-white md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[820px]`}>And if you don&apos;t love it?</h2>
            <p className="mt-5 max-w-[600px] text-[18px] leading-[1.65] text-white/85">It depends on what you order. Check yours before you pay.</p>
            <div className="mt-10 md:mt-14"><ReturnChecker /></div>
            <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2 md:gap-12">
              <h3 className="font-display text-[28px] leading-tight md:text-[36px]">If it arrives damaged, tell us within 24 hours</h3>
              <div>
                <p className="text-[17px] leading-[1.65] text-white/85">
                  Email <a href="mailto:info@artacestudio.com" className="font-semibold text-white underline underline-offset-4">info@artacestudio.com</a> with your order number and clear photos of the painting and its packaging. We reply with next steps within one business day. Once we&apos;ve confirmed the problem, we arrange a repair, replacement or refund.
                </p>
                <Link href="/return-policy" className="mt-3 inline-flex min-h-[44px] items-center text-[16px] font-semibold text-[#ffb3cf] underline underline-offset-4">Read the full return policy</Link>
              </div>
            </div>
          </div>
        </section>

        <section className={`bg-[#ffd3e2] ${pad}`}>
          <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-2 lg:gap-20">
            <div>
              <h2 className={h2}>Got one of our paintings at home?</h2>
              <p className="mt-5 max-w-[480px] text-[18px] leading-[1.65]">Tell the next person what it&apos;s really like, good or bad. A couple of lines is plenty.</p>
              <a href={GOOGLE_WRITE_URL} target="_blank" rel="noopener noreferrer" className="app-press mt-8 inline-flex min-h-[56px] items-center justify-center gap-2 rounded-[12px] bg-[#0d3b2e] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#14533f] max-sm:w-full">
                Write a Google review
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="mt-4 text-[16px]">
                Something wrong with your order? <Link href="/contact-us" className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">Tell us and we&apos;ll help</Link>
              </p>
            </div>
            <div>
              <h3 className="text-[17px] font-semibold">Not sure what to write?</h3>
              <ul className="mt-3 divide-y divide-[#0d3b2e]/25">
                {PROMPTS.map((prompt) => (
                  <li key={prompt} className="py-5 font-display text-[24px] leading-[1.3] md:text-[30px]">{prompt}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={pad}>
          <div className="mx-auto max-w-[1280px] lg:grid lg:grid-cols-[1fr_1.4fr] lg:gap-20">
            <h2 className={h2}>Questions about buying from us</h2>
            <div className="mt-8 divide-y divide-[#0d3b2e]/20 border-y border-[#0d3b2e]/20 lg:mt-0">
              {FAQS.map(({ question, answer }) => (
                <details key={question} className="group">
                  <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold leading-snug md:text-[19px] [&::-webkit-details-marker]:hidden">
                    {question}
                    <Plus className="h-5 w-5 shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="max-w-[640px] pb-6 text-[17px] leading-[1.65] text-[#3f564c]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 md:px-12 md:pb-28">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-7 border-t border-[#0d3b2e]/25 pt-12 md:pt-16 lg:flex-row lg:items-end lg:justify-between">
            <h2 className={`${h2} max-w-[640px]`}>Find the painting you&apos;ll write about</h2>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link href="/shop" className="app-press inline-flex min-h-[56px] items-center justify-center rounded-[12px] bg-[#0d3b2e] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#14533f]">See the paintings</Link>
              <Link href="/custom-order" className="app-press inline-flex min-h-[56px] items-center justify-center rounded-[12px] border border-[#0d3b2e]/50 px-7 text-[16px] font-semibold transition-colors hover:border-[#0d3b2e]">Order a custom painting</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
