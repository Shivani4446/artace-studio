import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, RotateCcw, Truck, Wallet } from "lucide-react";
import { whatsappHref } from "@/components/rooms/filters";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

const PROMISES = [
  { icon: Truck, title: "Free shipping", text: "On every order across India" },
  { icon: RotateCcw, title: "15-day returns", text: "On default-size, unframed paintings", href: "/return-policy" },
  { icon: BadgeCheck, title: "Certificate included", text: "With every handmade original" },
  { icon: Wallet, title: "Pay your way", text: "UPI, cards, net banking and wallets" },
];

/** Buying reassurance. Wording follows lib/llm-info/content.ts. */
export function PromiseStrip() {
  return (
    <section aria-label="Why buy from Artace Studio" className="border-y border-black/10 bg-[#fcfaf7]">
      <ul className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-6 gap-y-6 px-6 py-8 md:px-12 lg:grid-cols-4">
        {PROMISES.map(({ icon: Icon, title, text, href }) => (
          <li key={title} className="flex flex-col gap-2.5 sm:flex-row sm:gap-3.5">
            <Icon className="h-6 w-6 shrink-0 text-[#9a4a22]" strokeWidth={1.6} aria-hidden="true" />
            <div>
              <p className="text-[15px] font-semibold text-[#1f1f1f]">{title}</p>
              <p className="mt-0.5 text-[14px] leading-snug text-[#5b5b5b]">
                {text}
                {href && (
                  <>
                    {". "}
                    <Link href={href} className="underline underline-offset-2">
                      See policy
                    </Link>
                  </>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Same published reviews as components/homepage/Testimonials.tsx.
const REVIEWS = [
  {
    text: "Artace helped us choose the right piece and size for our living room. The final result changed the entire atmosphere of the space.",
    name: "Anuj Kathed",
    place: "Mumbai",
    avatar: "/anuj-kathed-review.webp",
  },
  {
    text: "Excellent communication, secure packaging, and authentic handmade art. We are already planning our next purchase.",
    name: "Shruti Prabhune",
    place: "Thane",
    avatar: "/shruti_prabhune_review.webp",
  },
];

export function RoomReviews() {
  return (
    <section className="bg-[#fcfaf7] py-16 md:py-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-12">
        <h2 className="sr-only">What customers say</h2>
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          {REVIEWS.map((review) => (
            <figure key={review.name}>
              <blockquote className="font-display text-[23px] leading-[1.4] text-[#1f1f1f] md:text-[29px]">
                &ldquo;{review.text}&rdquo;
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 text-[15px] text-[#5b5b5b]">
                <Image src={review.avatar} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                <span>
                  <span className="block font-semibold text-[#1f1f1f]">{review.name}</span>
                  {review.place}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <Link href="/reviews" className="mt-10 inline-block text-[15px] font-medium text-[#1f1f1f] underline underline-offset-4">
          Read all reviews
        </Link>
      </div>
    </section>
  );
}

export function CustomCta({ title, text, whatsappText }: { title: string; text: string; whatsappText: string }) {
  return (
    <section className="bg-[#8f4526] py-16 text-white md:py-24">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 md:px-12 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[720px]">
          <h2 className="font-display text-[34px] leading-[1.1] md:text-[54px]">{title}</h2>
          <p className="mt-4 text-[16px] leading-[1.7] text-white/90 md:text-[18px]">{text}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Link
            href="/custom-order"
            className="app-press inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[12px] bg-white px-7 text-[16px] font-semibold text-[#1f1f1f]"
          >
            Start a custom order
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a
            href={whatsappHref(whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="app-press inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] border border-white/60 px-7 text-[16px] font-semibold transition-colors hover:bg-white/10"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
