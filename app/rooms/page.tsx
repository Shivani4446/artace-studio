import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ShippingPartners from "@/components/shipping/ShippingPartners";
import ArtFinder from "@/components/rooms/ArtFinder";
import RoomGallery from "@/components/rooms/RoomGallery";
import { CustomCta, PromiseStrip, RoomReviews } from "@/components/rooms/RoomSections";
import VastuCompass from "@/components/rooms/VastuCompass";
import WallPreview from "@/components/rooms/WallPreview";
import FAQSection from "@/components/seo/FAQSection";
import { fetchProductsBySlugs, getLowestPrice } from "@/lib/rooms";
import { COMMON_ROOM_FAQS, ROOMS, isPreviewable, type RoomFaq } from "@/lib/rooms-content";
import { generateFaqSchema } from "@/lib/schema/faq";
import { buildSiteUrl } from "@/lib/site";

export const runtime = "edge";
export const revalidate = 300;

const TITLE = "Shop Paintings by Room | Wall Art for Every Indian Home | Artace Studio";
const DESCRIPTION =
  "Find handmade paintings by room: living room, bedroom, pooja room, entrance, kids' room, office and more. Preview sizes on a wall, filter by budget, free shipping across India.";
const OG_IMAGE = "/images/living-room.jpeg";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/rooms" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/rooms",
    type: "website",
    images: [{ url: buildSiteUrl(OG_IMAGE), width: 1402, height: 1122, alt: ROOMS[0].image.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [buildSiteUrl(OG_IMAGE)],
  },
};

const HERO_ROOM_SLUGS = ["living-room", "entryway", "bedroom", "meditation-room", "home-office"];
// One or two easy-to-judge canvases per room keep the thumbnail strip short.
const PREVIEWS_PER_ROOM = 2;

const FAQS: RoomFaq[] = [
  {
    question: "How do I choose the right painting size for my wall?",
    answer:
      "Measure the furniture below it, not the wall. A painting about two-thirds of that width almost always looks right. The wall preview on this page shows it to scale.",
  },
  {
    question: "Which room should I start with?",
    answer:
      "Start with the living room or the entrance. They are seen most often by family and guests, so one good painting there makes the biggest difference.",
  },
  {
    question: "How high should I hang a painting?",
    answer:
      "Keep the centre at about 57 to 60 inches from the floor. Above a sofa, bed or console, leave 6 to 8 inches between the furniture and the canvas.",
  },
  ...COMMON_ROOM_FAQS,
];

export default async function RoomsPage() {
  const products = await fetchProductsBySlugs(ROOMS.flatMap((room) => room.productSlugs));
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  const galleryRooms = ROOMS.map((room) => {
    const roomProducts = room.productSlugs.flatMap((slug) => bySlug.get(slug) ?? []);
    return {
      slug: room.slug,
      name: room.name,
      tagline: room.tagline,
      group: room.group,
      image: { src: room.image.src, alt: room.image.alt },
      count: roomProducts.length,
      fromPrice: getLowestPrice(roomProducts),
    };
  });

  const previewSlugs = new Set(
    ROOMS.flatMap((room) =>
      room.productSlugs.filter((slug) => isPreviewable(slug) && bySlug.has(slug)).slice(0, PREVIEWS_PER_ROOM)
    )
  );
  const previewProducts = products.filter((product) => previewSlugs.has(product.slug));
  const furniture = [...new Map(ROOMS.map((room) => [room.furniture.label, room.furniture])).values()];
  const heroRooms = HERO_ROOM_SLUGS.flatMap((slug) => ROOMS.find((room) => room.slug === slug) ?? []);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${buildSiteUrl("/rooms")}#webpage`,
        url: buildSiteUrl("/rooms"),
        name: "Shop paintings by room",
        description: DESCRIPTION,
        isPartOf: { "@id": `${buildSiteUrl("/")}#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Shop by Room", item: buildSiteUrl("/rooms") },
        ],
      },
      {
        "@type": "ItemList",
        numberOfItems: ROOMS.length,
        itemListElement: ROOMS.map((room, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: buildSiteUrl(`/rooms/${room.slug}`),
          name: room.h1,
          image: buildSiteUrl(room.image.src),
        })),
      },
      generateFaqSchema(FAQS),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-[#fcfaf7] text-[#1f1f1f]">
        <section className="pb-12 pt-8 md:pb-16 md:pt-12">
          <div className="mx-auto grid max-w-[1440px] gap-5 px-6 md:px-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-14">
            <h1 className="rooms-rise font-display text-[36px] leading-[1.06] md:text-[56px]">
              Paintings for every room in your home
            </h1>
            <div className="rooms-rise" style={{ animationDelay: "90ms" }}>
              <p className="max-w-[52ch] text-[16px] leading-[1.7] text-[#5b5b5b] md:text-[18px]">
                From the sofa wall to the mandir corner, start with the room and we&apos;ll show you what fits. Handmade
                in India, with free shipping across the country.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href="#art-finder"
                  className="app-press group inline-flex min-h-[52px] items-center gap-2 rounded-[12px] bg-[#1f1f1f] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#3a332c]"
                >
                  Find my painting
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </a>
                <a
                  href="#wall-preview"
                  className="app-press inline-flex min-h-[52px] items-center rounded-[12px] border border-[#1f1f1f]/30 px-6 text-[16px] font-semibold transition-colors hover:border-[#1f1f1f]"
                >
                  Check the size
                </a>
              </div>
            </div>
          </div>

          <div
            className="rooms-panels rooms-scroller rooms-rise mx-auto mt-8 flex max-w-[1440px] snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 md:mt-12 md:px-12 lg:overflow-visible"
            style={{ animationDelay: "180ms" }}
          >
            {heroRooms.map((room, index) => (
              <Link
                key={room.slug}
                href={`/rooms/${room.slug}`}
                className="rooms-panel relative block h-[340px] min-w-[74vw] snap-start overflow-hidden rounded-[20px] bg-[#d6d2ca] sm:min-w-[320px] lg:h-[min(520px,58vh)] lg:min-w-0 lg:rounded-[24px]"
              >
                <Image
                  src={room.image.src}
                  alt={room.image.alt}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 639px) 75vw, (max-width: 1023px) 320px, 50vw"
                  className="object-cover"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="absolute inset-x-5 bottom-5 text-white">
                  <span className="block font-display text-[23px] leading-tight">{room.name}</span>
                  <span className="rooms-panel-detail mt-1 hidden whitespace-nowrap text-[15px] text-white/85 lg:block">
                    {room.tagline}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <PromiseStrip />

        <section id="all-rooms" className="scroll-mt-32 py-16 md:py-24">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <h2 className="mb-6 font-display text-[32px] leading-[1.1] md:mb-8 md:text-[48px]">Where is it going?</h2>
            <RoomGallery rooms={galleryRooms} />
          </div>
        </section>

        <ArtFinder
          rooms={ROOMS.map(({ slug, name, productSlugs }) => ({ slug, name, productSlugs }))}
          products={products}
        />

        {previewProducts.length > 0 && (
          <WallPreview
            title="Will it look right on your wall?"
            intro="Pick your furniture, wall colour and painting. Everything is drawn to scale, so there are no surprises when the parcel arrives."
            products={previewProducts}
            furniture={furniture}
          />
        )}

        <VastuCompass
          title="Choosing by Vastu?"
          intro="Stand in the middle of the room, check the compass on your phone, then tap the side of the room your wall is on."
          initialDirection="northeast"
        />

        <RoomReviews />

        <ShippingPartners />

        <FAQSection
          eyebrow="Good to know"
          title="Before you pick a painting"
          items={FAQS}
          className="bg-[#f4f0e8] py-14 md:py-24"
        />

        <CustomCta
          title="Can't find the one for your wall?"
          text="Share a photo of the space, your idea and your budget. Our artists can paint it in the size you need, and you'll see progress along the way."
          whatsappText="Hi Artace Studio, I'd like help choosing a painting. I'll share a photo of my wall."
        />
      </main>
    </>
  );
}
