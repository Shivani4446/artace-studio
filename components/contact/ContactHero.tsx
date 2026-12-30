import Image from "next/image";
import { Phone } from "lucide-react";
import { whatsappHref } from "@/components/rooms/filters";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { EMAIL, PHONES } from "@/lib/contact/content";
import CopyEmail from "./CopyEmail";
import StudioHours from "./StudioHours";

export default function ContactHero() {
  return (
    <section className="bg-white lg:grid lg:grid-cols-[minmax(0,1fr)_42%]">
      <div className="px-4 py-10 sm:px-6 md:px-12 md:py-16 lg:pr-16 xl:pl-[max(48px,calc((100vw-1200px)/2))]">
        <h1 className="font-display text-[38px] leading-[1.05] md:text-[60px]">Contact Artace Studio</h1>
        <p className="mt-4 max-w-[480px] text-[17px] leading-[1.6] text-[#4d5f59] md:text-[18px]">
          Ask about a painting, an order or an idea for your wall, in English, Hindi or Marathi.
        </p>

        <a
          href={whatsappHref("Hi Artace Studio, ")}
          target="_blank"
          rel="noopener noreferrer"
          className="app-press mt-8 flex min-h-[76px] items-center gap-4 rounded-[14px] bg-[#0d5a4a] px-5 py-4 text-white transition-colors hover:bg-[#0a483b] sm:px-6"
        >
          <WhatsAppIcon className="h-9 w-9" />
          <span>
            <span className="block text-[19px] font-semibold leading-tight md:text-[21px]">Chat on WhatsApp</span>
            <span className="mt-1 block text-[14px] leading-snug text-white/85 md:text-[15px]">Best for sending a photo of your wall</span>
          </span>
        </a>

        <dl className="mt-3">
          <div className="border-b border-[#0d5a4a]/20 py-4">
            <dt className="text-[14px] text-[#4d5f59]">Call the studio</dt>
            <dd className="mt-0.5 flex flex-wrap gap-x-8">
              {PHONES.map(({ label, href }) => (
                <a key={href} href={href} className="inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap text-[20px] font-medium tabular-nums underline-offset-4 hover:underline md:text-[22px]">
                  <Phone className="h-[18px] w-[18px] text-[#0d5a4a]" aria-hidden="true" />
                  {label}
                </a>
              ))}
            </dd>
          </div>
          <div className="border-b border-[#0d5a4a]/20 py-4">
            <dt className="text-[14px] text-[#4d5f59]">Email</dt>
            <dd className="mt-0.5 flex flex-wrap items-center justify-between gap-x-4">
              <a href={`mailto:${EMAIL}`} className="inline-flex min-h-[44px] items-center text-[20px] font-medium underline-offset-4 hover:underline md:text-[22px]">
                {EMAIL}
              </a>
              <CopyEmail />
            </dd>
          </div>
        </dl>

        <div className="mt-7">
          <StudioHours />
        </div>
      </div>
      <div className="relative h-[220px] overflow-hidden sm:h-[320px] lg:h-auto">
        <Image
          src="/custom-order/vastu.webp"
          alt="Painting of a bright red, green and blue fish swimming through emerald water"
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 42vw"
          className="rooms-settle object-cover object-[50%_45%]"
        />
      </div>
    </section>
  );
}
