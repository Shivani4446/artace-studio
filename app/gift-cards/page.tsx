import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import GiftCardBalanceChecker from "@/components/gift-cards/GiftCardBalanceChecker";
import GiftCardHero from "@/components/gift-cards/GiftCardHero";
import GiftCardOccasions from "@/components/gift-cards/GiftCardOccasions";
import GiftCardPicks from "@/components/gift-cards/GiftCardPicks";
import GiftCardProvider from "@/components/gift-cards/GiftCardProvider";
import GiftCardPurchaseForm from "@/components/gift-cards/GiftCardPurchaseForm";
import GiftCardStickyBar from "@/components/gift-cards/GiftCardStickyBar";
import FAQSection, { type FAQItem } from "@/components/seo/FAQSection";
import { DENOMINATIONS, PROGRAM_NAME } from "@/lib/gift-cards/constants";
import { GIFT_DESIGNS, GIFT_PICKS } from "@/lib/gift-cards/designs";
import { fetchProductsBySlugs } from "@/lib/rooms";
import { generateFaqSchema } from "@/lib/schema/faq";
import { buildSiteUrl } from "@/lib/site";

export const runtime = "edge";
export const revalidate = 300;

const TITLE = "Art Gift Cards Online in India | ₹1,000 to ₹10,000 | Artace Studio";
const DESCRIPTION =
  "Give an art gift card for a housewarming, wedding, birthday or Diwali. Choose ₹1,000 to ₹10,000, add a message and share it on WhatsApp. Code by email, no expiry.";
const OG_IMAGE = buildSiteUrl(GIFT_DESIGNS[0].image);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: buildSiteUrl("/gift-cards") },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: buildSiteUrl("/gift-cards"),
    type: "website",
    images: [{ url: OG_IMAGE, width: 800, height: 800, alt: GIFT_DESIGNS[0].alt }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

// Rules confirmed by the studio: see "Gift Cards" in Website-pages.md.
const FAQS: FAQItem[] = [
  {
    question: "How is an Artace gift card delivered?",
    answer:
      "By email, as soon as your payment is confirmed. The code also appears on screen with your card, ready to send on WhatsApp or download as an image. Nothing is posted, so there is no courier to wait for.",
  },
  {
    question: "Is the gift card sent to me or to the person I'm gifting?",
    answer:
      "To you. That way you choose when they get it. Send the card on WhatsApp, forward the code, or print the downloaded card and put it in an envelope.",
  },
  {
    question: "Do Artace gift cards expire?",
    answer: "No, an Artace gift card never expires.",
  },
  {
    question: "What can a gift card be used for?",
    answer:
      "Anything bought through the normal checkout on Artace Studio, including paintings, prints and Samora products such as tote bags and coasters. It can't be used for custom portrait deposits, which are paid on a separate page.",
  },
  {
    question: "How do I use an Artace gift card?",
    answer:
      "Add what you'd like to your cart, go to checkout, open Redeem a gift card and enter the code. The amount comes off your total straight away.",
  },
  {
    question: "What if the painting costs more or less than the card?",
    answer:
      "If it costs more, they pay the difference. If it costs less, the remaining balance stays on the card for another order. You can check the balance on this page at any time.",
  },
  {
    question: "Can a gift card be combined with a coupon or Artace Rewards points?",
    answer:
      "Yes. A gift card, Artace Rewards points and a coupon code can all be used on the same order.",
  },
  {
    question: "Can I use a discount code to buy a gift card?",
    answer:
      "No. Gift cards are sold at face value, so a ₹5,000 card costs ₹5,000 and is worth ₹5,000. A coupon can be used later, on the order the card pays for.",
  },
  {
    question: "Can I get a refund on a gift card?",
    answer: "No. Gift card purchases are final and can't be refunded, whether or not the card has been used.",
  },
  {
    question: "Which gift card amounts are available?",
    answer:
      "₹1,000, ₹2,500, ₹5,000 and ₹10,000. For gifts to a whole team or a client list, see our corporate and bulk orders page.",
  },
];

const STEPS = [
  {
    title: "You make the card",
    text: "Choose an amount and artwork, write a message, and pay by UPI, card, net banking or wallet.",
  },
  {
    title: "You share it",
    text: "Send it on WhatsApp straight away, or download it and keep it for the day.",
  },
  {
    title: "They choose their art",
    text: "They enter the code at checkout. Whatever they don't spend stays on the card.",
  },
];

const ALTERNATIVES = [
  {
    title: "Give a gift card",
    text: "You're unsure of their taste, their wall or their colours. Or you need something today.",
    label: "Make a gift card",
    href: "#buy",
  },
  {
    title: "Give a painting",
    text: "You know their home well and have seen the wall. Browse by room to find the right piece.",
    label: "Shop paintings by room",
    href: "/rooms",
  },
  {
    title: "Give a custom portrait",
    text: "You have a favourite photo of them and about two weeks before the day.",
    label: "See custom portraits",
    href: "/custom-portraits",
  },
];

export default async function GiftCardsPage() {
  const products = await fetchProductsBySlugs(GIFT_PICKS.flatMap((picks) => picks.productSlugs));
  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const picks = GIFT_PICKS.map((item) => ({
    ...item,
    // Never show something the card wouldn't cover, even after a price change.
    products: item.productSlugs
      .flatMap((slug) => bySlug.get(slug) ?? [])
      .filter((product) => product.price !== null && product.price <= item.amount),
  }));

  const url = buildSiteUrl("/gift-cards");
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: PROGRAM_NAME,
        description: DESCRIPTION,
        image: GIFT_DESIGNS.map((design) => buildSiteUrl(design.image)),
        category: "Gift Cards",
        brand: { "@type": "Brand", name: "Artace Studio" },
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "INR",
          lowPrice: Math.min(...DENOMINATIONS),
          highPrice: Math.max(...DENOMINATIONS),
          offerCount: DENOMINATIONS.length,
          availability: "https://schema.org/InStock",
          url,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Gift Cards", item: url },
        ],
      },
      generateFaqSchema(FAQS),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <GiftCardProvider>
        <main className="bg-[#f4f2ee] text-[#1f1f1f]">
          <GiftCardHero />

          <section id="buy" className="scroll-mt-[var(--app-header-h,0px)] px-4 py-14 sm:px-6 md:px-12 md:py-20">
            <div className="mx-auto max-w-[1200px]">
              <h2 className="font-display text-[30px] leading-[1.1] md:text-[44px]">Make their gift card</h2>
              <p className="mt-3 max-w-[560px] text-[16px] leading-[1.65] text-[#595959] md:text-[17px]">
                The card changes as you type, so you see exactly what they&apos;ll get.
              </p>
              <div className="mt-8 md:mt-10">
                <GiftCardPurchaseForm />
              </div>
            </div>
          </section>

          <GiftCardPicks picks={picks} />

          <GiftCardOccasions />

          <section className="bg-[#123a36] px-4 py-14 text-[#fbf6ec] sm:px-6 md:px-12 md:py-24">
            <div className="mx-auto max-w-[1200px]">
              <h2 className="font-display text-[30px] leading-[1.1] md:text-[44px]">How an Artace gift card works</h2>
              <ol className="mt-9 grid gap-8 md:grid-cols-3 md:gap-10">
                {STEPS.map(({ title, text }, index) => (
                  <li key={title} className="border-t border-[#fbf6ec]/25 pt-5">
                    <span className="font-display text-[30px] leading-none text-[#eab658]">{index + 1}</span>
                    <h3 className="mt-3 font-display text-[22px] leading-tight">{title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-[#fbf6ec]/80">{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="px-4 py-14 sm:px-6 md:px-12 md:py-24">
            <div className="mx-auto max-w-[1200px]">
              <h2 className="max-w-[640px] font-display text-[30px] leading-[1.1] md:text-[44px]">
                Gift card, painting or portrait?
              </h2>
              <ul className="mt-9 grid gap-8 md:grid-cols-3 md:gap-10">
                {ALTERNATIVES.map(({ title, text, label, href }) => (
                  <li key={title} className="flex flex-col border-t-2 border-[#1f5a53] pt-5">
                    <h3 className="font-display text-[22px] leading-tight">{title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-[#595959]">{text}</p>
                    <Link
                      href={href}
                      className="group mt-auto inline-flex min-h-[48px] items-center gap-2 self-start pt-2 text-[15px] font-semibold underline underline-offset-4"
                    >
                      {label}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="balance" className="scroll-mt-32 bg-[#eadfce] px-4 py-14 sm:px-6 md:px-12 md:py-20">
            <div className="mx-auto grid max-w-[1200px] items-center gap-8 lg:grid-cols-2 lg:gap-16">
              <div>
                <h2 className="font-display text-[30px] leading-[1.1] md:text-[44px]">Already have a gift card?</h2>
                <p className="mt-3 max-w-[460px] text-[16px] leading-[1.65] text-[#594d42] md:text-[17px]">
                  Check your balance here. To spend it, enter the same code at checkout.
                </p>
              </div>
              <GiftCardBalanceChecker />
            </div>
          </section>

          <FAQSection title="Gift card questions, answered" items={FAQS} id="gift-cards-faq" />

          <p className="px-4 pb-14 text-center text-[15px] text-[#595959] md:pb-20">
            Gifting a team or clients?{" "}
            <Link href="/corporate-bulk-orders" className="font-medium text-[#1f1f1f] underline underline-offset-2">
              See corporate and bulk orders
            </Link>
          </p>
        </main>
        <GiftCardStickyBar />
      </GiftCardProvider>
    </>
  );
}
