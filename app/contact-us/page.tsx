import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Phone } from "lucide-react";
import ContactHero from "@/components/contact/ContactHero";
import MessageForm from "@/components/contact/MessageForm";
import { CALL_BOOKING_URL, CLOSE_HOUR, DEADLINES, EMAIL, FAQS, OPEN_HOUR, PHONES } from "@/lib/contact/content";
import { generateFaqSchema } from "@/lib/schema/faq";
import { buildSiteUrl } from "@/lib/site";

const TITLE = "Contact Artace Studio | WhatsApp, Phone, Email & Studio in Pune";
const DESCRIPTION =
  "Call or WhatsApp Artace Studio on +91 96576 09102, 9 AM to 9 PM India time. Get help choosing a painting, with an order or a return, or plan a visit to our Pune studio.";
const URL = buildSiteUrl("/contact-us");
const OG_IMAGE = buildSiteUrl("/contact/og.webp");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Painting of a bright fish in emerald water" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const time = (hour: number) => `${String(hour).padStart(2, "0")}:00:00+05:30`;

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${URL}#webpage`,
      url: URL,
      name: "Contact Artace Studio",
      description: DESCRIPTION,
      mainEntity: { "@id": `${buildSiteUrl("/")}#organization` },
    },
    {
      "@type": "ArtGallery",
      "@id": `${buildSiteUrl("/")}#organization`,
      name: "Artace Studio",
      url: buildSiteUrl("/"),
      email: EMAIL,
      telephone: "+91-9657609102",
      address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
      contactPoint: PHONES.map(({ href }) => ({
        "@type": "ContactPoint",
        telephone: href.replace("tel:", ""),
        contactType: "customer service",
        availableLanguage: ["English", "Hindi", "Marathi"],
        hoursAvailable: { "@type": "OpeningHoursSpecification", opens: time(OPEN_HOUR), closes: time(CLOSE_HOUR) },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Contact", item: URL },
      ],
    },
    generateFaqSchema(FAQS),
  ],
};

export default function ContactPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-white text-[#14211d]">
        <ContactHero />
        <MessageForm />

        <section id="order-help" className="scroll-mt-[var(--app-header-h,0px)] px-4 py-14 sm:px-6 md:px-12 md:py-24">
          <div className="mx-auto max-w-[1200px]">
            <h2 className="max-w-[680px] text-balance font-display text-[32px] leading-[1.1] md:text-[46px]">
              Order problems have time limits
            </h2>
            <ul className="mt-8 md:mt-12">
              {DEADLINES.map(({ time: limit, from, title, text, link }) => (
                <li key={title} className="grid gap-x-10 gap-y-3 border-t border-[#0d5a4a]/25 py-7 md:grid-cols-[250px_1fr_auto] md:items-baseline md:py-9">
                  <div className="flex items-baseline gap-2.5 md:block">
                    <span className="font-display text-[34px] leading-none text-[#c73a17] md:text-[48px]">{limit}</span>
                    <span className="text-[15px] text-[#4d5f59] md:mt-2 md:block">{from}</span>
                  </div>
                  <div>
                    <h3 className="text-[18px] font-semibold leading-snug md:text-[20px]">{title}</h3>
                    <p className="mt-1.5 max-w-[540px] text-[16px] leading-[1.6] text-[#4d5f59]">{text}</p>
                  </div>
                  <Link href={link.href} className="inline-flex min-h-[44px] items-center justify-self-start text-[16px] font-semibold text-[#0d5a4a] underline underline-offset-4">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="visit" className="scroll-mt-[var(--app-header-h,0px)] bg-[#e8f0ed] lg:grid lg:grid-cols-[55%_minmax(0,1fr)] lg:items-stretch">
          <figure className="relative">
            <div className="relative aspect-[3/2] sm:aspect-[2/1] lg:aspect-auto lg:h-full lg:min-h-[520px]">
              <Image
                src="/contact/exhibition-visitors.webp"
                alt="Three visitors looking at paintings hung on a gallery wall"
                fill
                sizes="(max-width: 1023px) 100vw, 55vw"
                className="object-cover object-[35%_50%]"
              />
            </div>
            <figcaption className="px-4 pt-2 text-[13px] text-[#4d5f59] sm:px-6 md:px-12 lg:absolute lg:bottom-0 lg:left-0 lg:bg-[#e8f0ed] lg:px-4 lg:py-2">
              Visitors at the Trishakti art exhibition in Gujarat, where we showed our paintings
            </figcaption>
          </figure>
          <div className="px-4 pb-14 pt-8 sm:px-6 md:px-12 md:pb-20 lg:self-center lg:px-16 lg:py-20">
            <h2 className="font-display text-[32px] leading-[1.1] md:text-[46px]">See the paintings in person</h2>
            <p className="mt-4 max-w-[460px] text-[17px] leading-[1.65] text-[#40524c]">
              Our studio is in Pune, Maharashtra, and you&apos;re welcome to visit. Call before you come so we can agree a time. Tell us which paintings you&apos;d like to see.
            </p>
            <a href={PHONES[0].href} className="app-press mt-7 inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-[#14211d] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-black max-sm:w-full">
              <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
              Call to plan a visit
            </a>
            <p className="mt-5 text-[16px] leading-[1.6] text-[#40524c]">
              Too far from Pune?{" "}
              <a href={CALL_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#14211d] underline underline-offset-4">
                Book a call online
              </a>{" "}
              at a time that suits you.
            </p>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 md:px-12 md:py-24">
          <div className="mx-auto grid max-w-[1200px] gap-6 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
            <h2 className="font-display text-[32px] leading-[1.1] md:text-[46px]">Before you write</h2>
            <div>
              {FAQS.map(({ question, answer }) => (
                <details key={question} className="group border-b border-[#0d5a4a]/25">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                    <h3>{question}</h3>
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#0d5a4a] transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="max-w-[580px] pb-6 text-[16px] leading-[1.65] text-[#4d5f59]">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
