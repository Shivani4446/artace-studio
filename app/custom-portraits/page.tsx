import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import ShippingPartners from "@/components/shipping/ShippingPartners";
import CustomPortraitForm from "@/components/custom-portraits/CustomPortraitForm";
import OccasionDeadlines from "@/components/custom-portraits/OccasionDeadlines";
import PortraitFinalCta from "@/components/custom-portraits/PortraitFinalCta";
import PortraitGallery from "@/components/custom-portraits/PortraitGallery";
import PortraitHero from "@/components/custom-portraits/PortraitHero";
import PortraitOrderProvider from "@/components/custom-portraits/PortraitOrderProvider";
import PortraitMatcher from "@/components/custom-portraits/PortraitMatcher";
import PortraitProcess from "@/components/custom-portraits/PortraitProcess";
import PortraitStickyBar from "@/components/custom-portraits/PortraitStickyBar";
import FAQSection, { type FAQItem } from "@/components/seo/FAQSection";
import { buildSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Custom Portrait Paintings – Hand-Painted From Your Photo | Artace Studio",
  description:
    "Single, Couple, Family & Baby portraits hand-painted from your photo. Get an instant price estimate and pay just 10% to confirm — starting from ₹4,000.",
  alternates: {
    canonical: buildSiteUrl("/custom-portraits"),
  },
  openGraph: {
    title: "Custom Portrait Paintings – Hand-Painted From Your Photo | Artace Studio",
    description: "Get an instant estimate for your custom portrait — pay just 10% to confirm.",
    url: buildSiteUrl("/custom-portraits"),
  },
  twitter: {
    card: "summary_large_image",
    title: "Custom Portrait Paintings – Hand-Painted From Your Photo",
    description: "Single, Couple, Family & Baby portraits — starting from ₹4,000.",
  },
};

// Close crops of finished commissions (lib/custom-portraits/gallery.ts has the full works).
const DETAILS = [
  { src: "/portrait-art/detail-glasses.webp", alt: "Close-up of painted eyes behind glasses, with visible brushwork", caption: "Light on the glasses" },
  { src: "/portrait-art/detail-smile.webp", alt: "Close-up of a painted laughing face", caption: "The way someone laughs" },
  { src: "/portrait-art/detail-boy.webp", alt: "Close-up of a little boy's painted face", caption: "Eyes you'd know anywhere" },
];

const PROMISES = [
  {
    title: "Painted, never printed",
    text: "Every portrait is painted by hand on canvas. No prints, and nothing AI-generated.",
  },
  {
    title: "By an artist with a name",
    text: "Your portrait is created by a real, credited artist, not an anonymous production line.",
  },
  {
    title: "Certified as yours",
    text: "A Certificate of Authenticity comes with every commission.",
  },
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
  {
    name: "Shruti Prabhune",
    place: "Thane, India",
    text: "Excellent communication, secure packaging, and authentic handmade art. We are already planning our next purchase.",
  },
];

const FAQ_ITEMS: FAQItem[] = [
  {
    question: "How is my price estimate calculated?",
    answer:
      "We start from a real base price for your portrait type at our 12\" x 12\" reference size (Single from ₹4,500, Couple ₹5,500, Family ₹6,800, Baby ₹4,000), then adjust it for the size you choose. Larger portraits cost more in total but less per square inch, because the faces take most of the time at any size. Our team confirms the final price after seeing your photo, before any painting begins.",
  },
  {
    question: "What sizes are available?",
    answer:
      "Choose from our popular presets (12\"x12\", 16\"x20\", 18\"x24\", 24\"x36\") or enter any custom size between 4\" and 72\" on each side — your estimate updates instantly.",
  },
  {
    question: "What happens after I pay the deposit?",
    answer:
      "Your 10% deposit confirms your spot in our artists' queue. Our team reviews your reference photo, confirms the final price, and reaches out within 24-48 hours before any painting begins.",
  },
  {
    question: "Is the deposit refundable?",
    answer:
      "Yes. If you review the final concept and decide not to go ahead, we'll refund your deposit in full (100%). This applies to custom portraits only; other custom paintings follow our cancellation policy.",
  },
  {
    question: "Can I use a discount code?",
    answer:
      "Yes. Current Artace Studio offer codes work on custom portraits. Enter yours in the price section of the form: the discount comes off the full portrait price, so your deposit and your balance both go down.",
  },
  {
    question: "How long does a custom portrait take?",
    answer:
      "Most portraits take about 4-5 days to paint, plus about 5-7 days for delivery in India. Allow roughly two weeks in total from the day you order, and longer for large sizes or delivery abroad. Our team confirms your exact timeline after reviewing your photo.",
  },
  {
    question: "What photo quality do I need to provide?",
    answer:
      "A clear, well-lit, in-focus photo works best — the higher the resolution, the more detail our artists can capture. You can upload up to 3 reference photos.",
  },
  {
    question: "Can I request changes before the final painting starts?",
    answer:
      "Yes — when our team confirms your final price after reviewing your photo, you'll have the chance to share any specific requests (pose, background, framing) before painting begins.",
  },
  {
    question: "Do you ship internationally?",
    answer: "Yes, we ship worldwide. Shipping costs and timelines are confirmed along with your final price.",
  },
  {
    question: "What if I want more than one portrait?",
    answer:
      "Submit a separate request for each portrait so we can give you an accurate estimate and reference photo for every piece.",
  },
  {
    question: "Can I combine portrait types (e.g. a couple with their baby)?",
    answer:
      "Yes — choose the type that best fits your photo (for example, Family for a couple with their baby), and mention any specific combination in the notes field so our team can plan accordingly.",
  },
];

const CustomPortraitsPage = () => {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <PortraitOrderProvider>
        <main className="bg-[#f4f2ee] text-[#1f1f1f]">
          <PortraitHero />

          <PortraitMatcher />

          <section id="estimator" className="scroll-mt-[var(--app-header-h,0px)] px-4 py-14 sm:px-6 md:px-12 md:py-20">
            <div className="mx-auto max-w-[1200px]">
              <h2 className="font-display text-[30px] leading-[1.1] md:text-[44px]">See it on your wall, with the price</h2>
              <p className="mt-3 max-w-[560px] text-[16px] leading-[1.65] text-[#595959] md:text-[17px]">
                Pick who&apos;s in it and how big. The price updates as you go.
              </p>
              <div className="mt-8 md:mt-10">
                <CustomPortraitForm />
              </div>
            </div>
          </section>

          <PortraitGallery />

          <OccasionDeadlines />

          <PortraitProcess />

          <section className="bg-[#eadfce] px-4 py-14 sm:px-6 md:px-12 md:py-24">
            <div className="mx-auto max-w-[1200px]">
              <h2 className="max-w-[620px] font-display text-[30px] leading-[1.1] md:text-[44px]">
                Look closely. A person painted this.
              </h2>
              <p className="mt-4 max-w-[560px] text-[16px] leading-[1.65] text-[#594d42] md:text-[17px]">
                Up close, you can see every decision the artist made. These are details from portraits we&apos;ve
                painted for customers.
              </p>
              <ul className="mt-10 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr]">
                {DETAILS.map(({ src, alt, caption }, index) => (
                  <li key={src} className={index === 0 ? "sm:col-span-2 lg:col-span-1" : undefined}>
                    <figure>
                      <span className="relative block h-[340px] overflow-hidden bg-[#d3c2a8] md:h-[440px]">
                        <Image src={src} alt={alt} fill sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 480px" className="object-cover" />
                      </span>
                      <figcaption className="mt-3 font-display text-[18px] leading-snug">{caption}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
              <ul className="mt-12 grid gap-8 border-t border-[#1f1f1f]/15 pt-10 md:grid-cols-3">
                {PROMISES.map(({ title, text }) => (
                  <li key={title}>
                    <h3 className="font-display text-[21px] leading-tight">{title}</h3>
                    <p className="mt-2 text-[15px] leading-[1.65] text-[#594d42]">{text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="px-4 pt-14 sm:px-6 md:px-12 md:pt-24">
            <div className="mx-auto max-w-[1200px]">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="font-display text-[30px] leading-[1.1] md:text-[44px]">From people who bought from us</h2>
                <Link href="/reviews" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-medium underline underline-offset-4">
                  <Star className="h-4 w-4 fill-[#d99a2b] text-[#d99a2b]" aria-hidden="true" />
                  5.0 on Google, 4.5 on Trustpilot
                </Link>
              </div>
              <div className="mt-8 grid gap-8 md:mt-10 md:grid-cols-3 md:gap-10">
                {REVIEWS.map(({ name, place, text }) => (
                  <figure key={name} className="border-t-2 border-[#c2673d] pt-5">
                    <blockquote className="font-display text-[20px] leading-[1.4] md:text-[22px]">
                      &ldquo;{text}&rdquo;
                    </blockquote>
                    <figcaption className="mt-4 text-[14px] text-[#595959]">
                      {name}, {place}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          <ShippingPartners />

          <FAQSection title="Custom Portraits FAQ" items={FAQ_ITEMS} />

          <p className="px-4 pb-14 text-center text-[15px] text-[#595959] md:pb-20">
            Want something other than a portrait?{" "}
            <Link href="/custom-order" className="font-medium text-[#1f1f1f] underline underline-offset-2">
              Visit Custom Paintings
            </Link>
          </p>

          <PortraitFinalCta />
        </main>
        <PortraitStickyBar />
      </PortraitOrderProvider>
    </>
  );
};

export default CustomPortraitsPage;
