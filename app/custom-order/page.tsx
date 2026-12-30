import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUp, Star } from "lucide-react";
import ShippingPartners from "@/components/shipping/ShippingPartners";
import BriefProvider from "@/components/custom-order/BriefProvider";
import CustomOrderForm from "@/components/custom-order/CustomOrderForm";
import CustomOrderHero from "@/components/custom-order/CustomOrderHero";
import IdeaStarters from "@/components/custom-order/IdeaStarters";
import OrderJourney from "@/components/custom-order/OrderJourney";
import OrderStickyBar from "@/components/custom-order/OrderStickyBar";
import StartBriefButton from "@/components/custom-order/StartBriefButton";
import Price from "@/components/rooms/Price";
import FAQSection, { type FAQItem } from "@/components/seo/FAQSection";
import { PRICE_GUIDE_SLUGS } from "@/lib/custom-order/content";
import { fetchProductsBySlugs } from "@/lib/rooms";
import { generateServiceSchema } from "@/lib/schema";
import { generateFaqSchema } from "@/lib/schema/faq";
import { buildSiteUrl } from "@/lib/site";

export const runtime = "edge";
export const revalidate = 300;

const TITLE = "Custom Paintings Online in India | Handmade to Order | Artace Studio";
const DESCRIPTION =
  "Commission a custom painting made by hand to your idea, size and colours. Get a quote within 24 hours, approve the concept first, and enjoy free delivery in India.";
const OG_IMAGE = buildSiteUrl("/custom-order/stage-finished.webp");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: buildSiteUrl("/custom-order") },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: buildSiteUrl("/custom-order"),
    type: "website",
    images: [{ url: OG_IMAGE, width: 880, height: 1100, alt: "Hand-painted garden path with autumn trees" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const PRICE_FACTORS = [
  { title: "Size", text: "The biggest factor. A larger canvas means more paint and more hours." },
  { title: "Detail", text: "A calm abstract takes less time than a temple full of figures." },
  { title: "Finish", text: "Rolled canvas costs the least. Stretching and framing add to it." },
];

const ROUTES = [
  { title: "People from a photo", text: "Couples, families, babies and parents. Prices show instantly, and a 10% deposit starts it.", label: "Custom portraits", href: "/custom-portraits" },
  { title: "A painting you've already found", text: "Love one in our shop but need another size? Open it and choose Order a Custom Size.", label: "Shop paintings", href: "/shop" },
  { title: "Several pieces for a business", text: "Offices, hotels and gifting, from one boardroom piece to 100+ paintings, with GST invoices.", label: "Corporate orders", href: "/corporate-bulk-orders" },
  { title: "You're a designer or architect", text: "A flat 15% trade discount, custom sizing and framing, with no minimum order.", label: "Trade program", href: "/trade" },
];

// Customer reviews already published on the homepage (components/homepage/Testimonials.tsx).
const REVIEWS = [
  {
    name: "Shreyas Bangale",
    place: "Texas, USA",
    text: "Purchased 2 paintings one from the gallery and second I customized on my own preference. Thank You Artace Studio.",
  },
  {
    name: "Vaibhav Laturkar",
    place: "Pune, India",
    text: "Best Customizable painting store in Pune. I loved to purchase my own customized painting from Artace Studio.",
  },
];

// Facts and policies follow lib/llm-info/content.ts and /cancellation-policy.
const FAQS: FAQItem[] = [
  {
    question: "How much does a custom painting cost in India?",
    answer:
      "It depends on the size, the amount of detail and the finish, so we quote after reading your idea. The quote is free and usually reaches you within 24 hours. Share a budget if you have one, and we'll suggest a size and level of detail that fits it.",
  },
  {
    question: "How long does a custom painting take?",
    answer:
      "About 4-5 days to paint once you approve the concept, plus about 5-7 days for delivery in India. Allow longer for very large or detailed work, and 1-2 weeks for international delivery.",
  },
  {
    question: "Will I see the painting before it's finished?",
    answer:
      "Yes. You approve the first concept or sketch before painting begins, and we share progress at each stage.",
  },
  {
    question: "Can I send a photo or a painting I like as a reference?",
    answer:
      "Yes, up to five images. Photos of your room, a place, a murti or a colour all help. Your artist uses them as a starting point for an original painting.",
  },
  {
    question: "What sizes can you paint?",
    answer:
      "Small desk pieces to large wall paintings. Pick a common size, enter your own, or ask us to suggest one. The preview on this page shows the size to scale above your furniture.",
  },
  {
    question: "Is it really hand-painted?",
    answer:
      "Yes. Every custom painting is made by hand by an artist and comes with a Certificate of Authenticity.",
  },
  {
    question: "Can I cancel or return a custom painting?",
    answer:
      "You can cancel for a full refund within 24 hours of ordering, or for a 90% refund after that until you approve the first concept. Once you approve it, the order can't be cancelled. Custom paintings can't be returned unless there is a quality issue caused by us.",
  },
  {
    question: "Does it come framed?",
    answer:
      "If you want it to. Choose rolled canvas, stretched canvas or framed. Unframed paintings travel rolled in a protective tube, and framed ones are boxed with bubble wrap.",
  },
  {
    question: "Do you deliver outside India?",
    answer:
      "Yes, to the USA, UK, Europe, Canada, Australia, New Zealand, UAE and Sri Lanka. Shipping depends on the destination and size, and customs duties are paid by you.",
  },
  {
    question: "Can I visit the studio?",
    answer:
      "Yes, our studio is in Pune. Call +91 96576 09102 between 9 AM and 9 PM to plan a visit.",
  },
];

export default async function CustomOrderPage() {
  const guide = await fetchProductsBySlugs(PRICE_GUIDE_SLUGS);
  const url = buildSiteUrl("/custom-order");
  const service = generateServiceSchema({
    name: "Custom paintings",
    description: DESCRIPTION,
    url,
    serviceType: "Custom painting commission",
    areaServed: ["India", "United States", "United Kingdom", "Europe", "Canada", "Australia", "New Zealand", "United Arab Emirates", "Sri Lanka"],
  });
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { ...service, image: OG_IMAGE },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Custom Paintings", item: url },
        ],
      },
      generateFaqSchema(FAQS),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <BriefProvider>
        <main className="bg-[#f6f4ef] text-[#1f1f1f]">
          <CustomOrderHero />

          <section id="brief" className="scroll-mt-[var(--app-header-h,0px)] px-4 py-14 sm:px-6 md:px-12 md:py-20">
            <div className="mx-auto max-w-[1200px]">
              <h2 className="font-display text-[30px] leading-[1.1] md:text-[46px]">Plan it on your wall</h2>
              <p className="mt-3 max-w-[560px] text-[16px] leading-[1.65] text-[#595959] md:text-[17px]">
                Answer what you can. One sentence about your idea is enough to get a quote.
              </p>
              <div className="mt-8 md:mt-10">
                <CustomOrderForm />
              </div>
            </div>
          </section>

          <IdeaStarters />

          <OrderJourney />

          <section id="cost" className="px-4 py-14 sm:px-6 md:px-12 md:py-24">
            <div className="mx-auto max-w-[1200px]">
              <h2 className="max-w-[680px] font-display text-[30px] leading-[1.1] md:text-[46px]">What does a custom painting cost?</h2>
              <p className="mt-4 max-w-[620px] text-[16px] leading-[1.65] text-[#595959] md:text-[17px]">
                We quote each one after reading your idea. Three things decide the price.
              </p>
              <dl className="mt-8 grid gap-6 md:grid-cols-3 md:gap-10">
                {PRICE_FACTORS.map(({ title, text }) => (
                  <div key={title} className="border-t-2 border-[#d9762b] pt-4">
                    <dt className="font-display text-[21px]">{title}</dt>
                    <dd className="mt-1.5 text-[15px] leading-[1.6] text-[#595959]">{text}</dd>
                  </div>
                ))}
              </dl>
              {guide.length > 0 && (
                <>
                  <h3 className="mt-14 font-display text-[24px] leading-tight md:text-[28px]">For comparison, ready paintings in our shop</h3>
                  <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
                    {guide.map((product) => {
                      const [first] = product.sizes;
                      return (
                        <li key={product.id}>
                          <Link href={`/shop/${product.slug}`} className="group block">
                            <span className="relative block aspect-square overflow-hidden rounded-[14px] bg-[#e9e3d8]">
                              <Image src={product.image} alt={product.imageAlt} fill sizes="(max-width: 1023px) 46vw, 282px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                            </span>
                            <span className="mt-3 line-clamp-2 block font-display text-[17px] leading-snug">{product.name}</span>
                            {product.price !== null && (
                              <span className="mt-1 block text-[14px] text-[#595959]">
                                {product.hasOptions && "From "}
                                <span className="font-semibold text-[#1f1f1f]"><Price amount={product.price} /></span>
                                {first && ` at ${first[0]} x ${first[1]} inches`}
                              </span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-6 max-w-[620px] text-[14px] leading-[1.6] text-[#595959]">
                    These are finished designs, so treat them as a guide. A one-off painting may cost more.
                  </p>
                </>
              )}
            </div>
          </section>

          <section className="bg-[#e6ebef] px-4 py-14 sm:px-6 md:px-12 md:py-24">
            <div className="mx-auto max-w-[1200px]">
              <h2 className="max-w-[640px] font-display text-[30px] leading-[1.1] md:text-[46px]">There may be a quicker way</h2>
              <ul className="mt-9 grid gap-x-12 md:grid-cols-2">
                {ROUTES.map(({ title, text, label, href }) => (
                  <li key={title} className="border-t border-[#17324d]/20 py-6">
                    <h3 className="font-display text-[22px] leading-tight">{title}</h3>
                    <p className="mt-2 max-w-[480px] text-[15px] leading-[1.65] text-[#4c5660]">{text}</p>
                    <Link href={href} className="group mt-1 inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold underline underline-offset-4">
                      {label}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="px-4 pt-14 sm:px-6 md:px-12 md:pt-24">
            <div className="mx-auto max-w-[1200px]">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-[30px] leading-[1.1] md:text-[46px]">From people who had one made</h2>
                <Link href="/reviews" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-medium underline underline-offset-4">
                  <Star className="h-4 w-4 fill-[#d99a2b] text-[#d99a2b]" aria-hidden="true" />
                  Read all reviews
                </Link>
              </div>
              <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-2 md:gap-12">
                {REVIEWS.map(({ name, place, text }) => (
                  <figure key={name}>
                    <blockquote className="font-display text-[22px] leading-[1.4] md:text-[27px]">&ldquo;{text}&rdquo;</blockquote>
                    <figcaption className="mt-4 text-[15px] text-[#595959]">
                      {name}, {place}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          <ShippingPartners />

          <FAQSection title="Custom painting questions, answered" items={FAQS} id="custom-order-faq" className="bg-[#f6f4ef] py-14 md:py-24" />

          <section className="bg-[#17324d] px-4 py-16 text-white sm:px-6 md:px-12 md:py-24">
            <div className="mx-auto flex max-w-[1200px] flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[640px]">
                <h2 className="font-display text-[34px] leading-[1.1] md:text-[54px]">What would you like on that wall?</h2>
                <p className="mt-4 text-[16px] leading-[1.65] text-white/85 md:text-[18px]">
                  A rough idea is fine. We&apos;ll help with the rest, and you decide once you&apos;ve seen the quote.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <StartBriefButton className="app-press inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[12px] bg-[#f0a04b] px-7 text-[16px] font-semibold text-[#1d1408] transition-colors hover:bg-[#f7b066]">
                  Describe your painting
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </StartBriefButton>
                <a
                  href="https://cal.com/artace-studio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-press inline-flex min-h-[54px] items-center justify-center rounded-[12px] border border-white/40 px-7 text-[16px] font-medium transition-colors hover:bg-white/10"
                >
                  Book a call
                </a>
              </div>
            </div>
          </section>
        </main>
        <OrderStickyBar />
      </BriefProvider>
    </>
  );
}
