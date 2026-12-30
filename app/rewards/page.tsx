import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import CheckoutExample from "@/components/rewards/CheckoutExample";
import Passbook from "@/components/rewards/Passbook";
import RewardsAccount from "@/components/rewards/RewardsAccount";
import { fetchProductsBySlugs } from "@/lib/rooms";
import { POINTS_PER_RUPEE_SPENT, POINT_VALUE_INR, PROGRAM_NAME } from "@/lib/rewards/constants";
import {
  EARNS,
  FALLBACK_ORDERS,
  FAQS,
  LIMITS,
  PASSBOOK_SLUGS,
  RUPEES_PER_POINT,
  SHORT_NAMES,
  SPEND_TO_UNLOCK,
  UNLOCK_SLUGS,
  rupees,
} from "@/lib/rewards/content";
import { generateFaqSchema } from "@/lib/schema/faq";
import { buildSiteUrl } from "@/lib/site";

export const runtime = "edge";
export const revalidate = 300;

const TITLE = `${PROGRAM_NAME} | Earn Points When You Buy Paintings | Artace Studio`;
const DESCRIPTION = `Earn 1 point for every ${rupees(RUPEES_PER_POINT)} you pay on paintings and prints. Each point takes ${rupees(POINT_VALUE_INR)} off a later order. Points never expire and work with discount codes.`;
const URL = buildSiteUrl("/rewards");
const OG_IMAGE = buildSiteUrl("/artace-studio-home-page-og-image.webp");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: [{ url: OG_IMAGE }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
        { "@type": "ListItem", position: 2, name: PROGRAM_NAME, item: URL },
      ],
    },
    generateFaqSchema(FAQS),
  ],
};

const h2 = "text-balance font-display text-[32px] leading-[1.1] md:text-[46px]";

export default async function RewardsPage() {
  const [examples, unlocking] = await Promise.all([fetchProductsBySlugs(PASSBOOK_SLUGS), fetchProductsBySlugs(UNLOCK_SLUGS)]);
  const live = examples.flatMap(({ slug, name, image, price }) =>
    price === null ? [] : [{ slug, name: SHORT_NAMES[slug] ?? name, image, price }]
  );
  const paintings = live.length >= 3 ? live : FALLBACK_ORDERS;
  const unlockers = unlocking.flatMap((product) =>
    product.price !== null && product.price >= SPEND_TO_UNLOCK ? [{ ...product, price: product.price }] : []
  ).slice(0, 4);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-white text-[#2a1508]">
        <section className="bg-[#f5b921] px-4 py-10 sm:px-6 md:px-12 md:py-16">
          <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[1fr_520px] lg:items-center lg:gap-16">
            <div>
              <h1 className="text-balance font-display text-[38px] leading-[1.05] md:text-[60px]">
                Buy a painting, earn towards the next one
              </h1>
              <p className="mt-5 max-w-[500px] text-[17px] leading-[1.6] md:text-[19px]">
                With {PROGRAM_NAME} you get 1 point for every {rupees(RUPEES_PER_POINT)} you pay. Each point takes {rupees(POINT_VALUE_INR)} off a later order, and points never expire.
              </p>
              <RewardsAccount />
            </div>
            <Passbook paintings={paintings} />
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 md:px-12 md:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[1fr_520px] lg:items-center lg:gap-16">
            <div>
              <h2 className={`${h2} max-w-[520px]`}>Points work alongside your other offers</h2>
              <p className="mt-4 max-w-[480px] text-[17px] leading-[1.65] text-[#5b3a2a]">
                Sign in, go to checkout and enter how many points to use. Add a discount code or a gift card to the same order if you have one.
              </p>
              <p className="mt-5 text-[16px]">
                <Link href="/gift-cards" className="inline-flex min-h-[44px] items-center font-semibold text-[#7b1e2b] underline underline-offset-4">
                  See gift cards
                </Link>
              </p>
            </div>
            <CheckoutExample />
          </div>
        </section>

        <section className="bg-[#7b1e2b] px-4 py-14 text-white sm:px-6 md:px-12 md:py-24">
          <div className="mx-auto max-w-[1200px]">
            <h2 className={h2}>What earns points, and what doesn&apos;t</h2>
            <div className="mt-9 grid gap-12 md:mt-12 md:grid-cols-2 md:gap-16 lg:gap-24">
              {[
                { heading: "Earns points", items: EARNS },
                { heading: "Doesn't earn points", items: LIMITS },
              ].map(({ heading, items }) => (
                <div key={heading}>
                  <h3 className="border-b-2 border-[#f5b921] pb-3 text-[17px] font-semibold text-[#ffd873]">{heading}</h3>
                  <ul>
                    {items.map(({ title, text }) => (
                      <li key={title} className="border-b border-white/25 py-5">
                        <div className="font-display text-[21px] leading-snug md:text-[23px]">{title}</div>
                        <div className="mt-1.5 text-[16px] leading-[1.6] text-white/85">{text}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {unlockers.length > 0 && (
          <section className="px-4 py-14 sm:px-6 md:px-12 md:py-24">
            <div className="mx-auto max-w-[1200px]">
              <h2 className={`${h2} max-w-[640px]`}>One of these unlocks your points straight away</h2>
              <p className="mt-4 max-w-[560px] text-[17px] leading-[1.65] text-[#5b3a2a]">
                You can use points once you have 100. Each of these paintings earns more than that on its own.
              </p>
              <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 lg:grid-cols-4 lg:gap-x-6">
                {unlockers.map((product) => (
                  <li key={product.id}>
                    <Link href={`/shop/${product.slug}`} className="group block">
                      <span className="relative block aspect-[4/5] overflow-hidden rounded-[12px] bg-[#f3ece2]">
                        <Image src={product.image} alt={product.imageAlt} fill sizes="(max-width: 1023px) 46vw, 282px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                      </span>
                      <span className="mt-3 block text-[16px] font-semibold text-[#7b1e2b]">
                        Earns {Math.floor(product.price * POINTS_PER_RUPEE_SPENT)} points
                      </span>
                      <span className="mt-1 line-clamp-2 font-display text-[17px] leading-snug group-hover:underline group-hover:underline-offset-4 md:text-[18px]">{product.name}</span>
                      <span className="mt-1 block text-[15px] text-[#5b3a2a]">{product.hasOptions && "From "}{rupees(product.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-[14px] text-[#5b3a2a]">Points shown are for the listed price. A discount code or gift card lowers what you pay, so it lowers the points too.</p>
            </div>
          </section>
        )}

        <section className="bg-[#fdf1d0] px-4 py-14 sm:px-6 md:px-12 md:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-6 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
            <div>
              <h2 className={h2}>Questions about points</h2>
              <p className="mt-4 text-[16px] leading-[1.6]">
                Points missing from an order?{" "}
                <Link href="/contact-us?topic=order#message" className="font-semibold text-[#7b1e2b] underline underline-offset-4">Tell us</Link>
              </p>
            </div>
            <div>
              {FAQS.map(({ question, answer }) => (
                <details key={question} className="group border-b border-[#7b1e2b]/30">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                    <h3>{question}</h3>
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#7b1e2b] transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="max-w-[580px] pb-6 text-[16px] leading-[1.65] text-[#5b3a2a]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
