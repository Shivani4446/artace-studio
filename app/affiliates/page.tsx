import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import EarningsLadder from "@/components/affiliates/EarningsLadder";
import HeroChat from "@/components/affiliates/HeroChat";
import ShareWords from "@/components/affiliates/ShareWords";
import SixtyDays from "@/components/affiliates/SixtyDays";
import { FAQS, HERO_SLUG, LADDER } from "@/lib/affiliates/content";
import { fetchProductsBySlugs } from "@/lib/rooms";
import { generateFaqSchema } from "@/lib/schema/faq";
import { buildSiteUrl } from "@/lib/site";

export const runtime = "edge";
export const revalidate = 300;

const TITLE = "Art Affiliate Programme in India: Earn 10% | Artace Studio";
const DESCRIPTION =
  "Share handmade Indian paintings and earn 10% of every order from your link. Free to join, 60 days to earn from each click, paid by UPI or bank transfer.";
const URL = buildSiteUrl("/affiliates");
const OG_IMAGE = buildSiteUrl("/affiliates/og.webp");
const APPLY = "/dashboard/affiliate";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Rajasthani Camel painting above a sofa in a sunny living room" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "@id": `${URL}#webpage`, url: URL, name: "Artace Studio affiliate programme", description: DESCRIPTION, primaryImageOfPage: OG_IMAGE },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Affiliate programme", item: URL },
      ],
    },
    generateFaqSchema(FAQS),
  ],
};

const STEPS = [
  ["Apply", "Sign in or make a free account, then give us your mobile number and city."],
  ["Get your link", "We read every application ourselves, usually within 24 to 48 hours. Your link then appears in your dashboard."],
  ["Share it", "Your dashboard counts every click and every order that comes from it."],
  ["We check the order", "A new sale shows as pending until we've checked it."],
  ["Get paid", "By UPI or bank transfer. We email you a list of the orders it covers."],
];

const h2 = "text-balance font-display text-[36px] leading-[1.07] md:text-[60px]";
const pad = "px-4 py-16 sm:px-6 md:px-12 md:py-28";
const cta = "app-press inline-flex min-h-[56px] items-center justify-center px-7 text-[16px] font-semibold transition-colors";

export default async function AffiliatesPage() {
  const products = await fetchProductsBySlugs(LADDER.map(({ slug }) => slug)).catch(() => []);
  const ladder = LADDER.map((item) => {
    const product = products.find(({ slug }) => slug === item.slug);
    return { ...item, price: product?.price ?? item.price, from: product?.hasOptions ?? false };
  });
  const heroPrice = ladder.find(({ slug }) => slug === HERO_SLUG)!.price;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-white text-[#10292c]">
        <section className="overflow-hidden bg-[#0c4a51] text-white">
          <div className="grid lg:min-h-[680px] lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1fr)]">
            <div className="flex flex-col justify-center px-4 pb-10 pt-10 sm:px-6 md:px-12 md:pt-16 lg:py-16 lg:pr-10 xl:pl-[max(48px,calc((100vw-1280px)/2))]">
              <h1 className="text-balance font-display text-[40px] leading-[1.04] md:text-[62px] lg:text-[48px] xl:text-[62px]">Get paid when they ask where your painting is from</h1>
              <p className="mt-6 max-w-[500px] text-[18px] leading-[1.6] text-white/90 md:text-[19px]">Join the Artace Studio affiliate programme. Answer with your link, and when they buy, 10% of what they pay is yours.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={APPLY} className={`${cta} bg-[#ff8a1f] text-[#10292c] hover:bg-[#ffa652]`}>Apply for free</Link>
                <a href="#earnings" className={`${cta} border border-white/60 hover:bg-white/10`}>See what you&apos;d earn</a>
              </div>
            </div>
            <div className="relative lg:min-h-full">
              <div className="relative h-[270px] sm:h-[420px] lg:absolute lg:inset-0 lg:h-auto">
                <Image src="/affiliates/room.webp" alt="Rajasthani Camel, a bright painting of a decorated camel, above a sofa in a sunny living room" fill priority sizes="(max-width: 1023px) 100vw, 56vw" className="object-cover object-[52%_20%] lg:object-[0%_0%]" />
              </div>
              <div className="relative mx-4 -mt-10 mb-10 sm:mx-auto sm:max-w-[440px] lg:absolute lg:bottom-10 lg:left-6 lg:m-0 lg:w-[380px] xl:-left-14">
                <HeroChat price={heroPrice} />
              </div>
            </div>
          </div>
        </section>

        <section id="earnings" className={`scroll-mt-[95px] overflow-hidden md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[860px] max-sm:text-[32px]`}><span className="block">10% of a tea coaster.</span> <span className="block">10% of a masterpiece.</span></h2>
            <p className="mt-5 max-w-[600px] text-[18px] leading-[1.65]">The rate is the same on everything in our shop. Pick something your friends would love.</p>
            <div className="mt-12 md:mt-10 lg:-mt-10"><EarningsLadder items={ladder} /></div>
          </div>
        </section>

        <section className={`bg-[#d8e8e5] ${pad}`}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[860px]`}>Nobody buys a painting in five minutes</h2>
            <p className="mt-5 max-w-[640px] text-[18px] leading-[1.65]">They measure the wall and ask the family first. So if someone opens your link today, you have 60 days to earn from it.</p>
            <div className="mt-10 md:mt-14"><SixtyDays /></div>
          </div>
        </section>

        <section className={`bg-[#0c4a51] text-white ${pad}`}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[820px]`}>What to say, and where to say it</h2>
            <p className="mt-5 max-w-[640px] text-[18px] leading-[1.65] text-white/90">Your link works on any page of our site. Just add your code to the end:</p>
            <div className="mt-4 text-[17px] [overflow-wrap:anywhere] md:text-[20px]">artacestudio.com/<wbr />shop/<wbr />{HERO_SLUG}<wbr /><strong className="whitespace-nowrap bg-[#ff8a1f] px-1.5 py-0.5 font-semibold text-[#10292c]">?ref=your-code</strong></div>
            <div className="mt-12 md:mt-20"><ShareWords /></div>
            <p className="mt-10 max-w-[720px] border-t border-white/30 pt-6 text-[16px] leading-[1.65] text-white/90">Every example says you earn a commission. India&apos;s advertising rules ask for that, and people trust you more when you tell them.</p>
          </div>
        </section>

        <section className={`bg-[#ff8a1f] ${pad}`}>
          <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
            <div className="lg:sticky lg:top-[180px] lg:self-start">
              <h2 className={h2}>From applying to getting paid</h2>
              <p className="mt-5 max-w-[440px] text-[18px] leading-[1.65]">It&apos;s free, and there&apos;s no minimum following. A family WhatsApp group is a fine place to start.</p>
              <Link href={APPLY} className={`${cta} mt-8 bg-[#10292c] text-white hover:bg-black max-sm:w-full`}>Apply for free</Link>
            </div>
            <ol className="border-t-2 border-[#10292c]">
              {STEPS.map(([title, text], index) => (
                <li key={title} className="grid grid-cols-[48px_1fr] gap-x-3 border-b border-[#10292c]/50 py-6 md:grid-cols-[84px_1fr] md:py-8">
                  <span aria-hidden="true" className="font-display text-[34px] leading-none md:text-[52px]">{index + 1}</span>
                  <div>
                    <h3 className="font-display text-[26px] leading-[1.15] md:text-[34px]">{title}</h3>
                    <p className="mt-2 text-[17px] leading-[1.6] md:text-[18px]">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={pad}>
          <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-24">
            <div>
              <h2 className={h2}>Before you apply</h2>
              <p className="mt-5 max-w-[380px] text-[17px] leading-[1.65]">Buying art for clients? See our <Link href="/trade" className="font-semibold underline underline-offset-4">trade programme</Link>. Something else? <Link href="/contact-us" className="font-semibold underline underline-offset-4">Ask us</Link>.</p>
            </div>
            <div className="border-t border-[#10292c]/30">
              {FAQS.map(({ question, answer }) => (
                <details key={question} className="group border-b border-[#10292c]/30">
                  <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[18px] font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                    <h3>{question}</h3>
                    <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="max-w-[640px] pb-6 text-[17px] leading-[1.65]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
