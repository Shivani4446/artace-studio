import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ShippingPartners from "@/components/shipping/ShippingPartners";
import Reveal from "@/components/atelier/collection/Reveal";
import Price from "@/components/rooms/Price";
import RoomCollection from "@/components/rooms/RoomCollection";
import { CustomCta, PromiseStrip, RoomReviews } from "@/components/rooms/RoomSections";
import RoomSwitcher from "@/components/rooms/RoomSwitcher";
import VastuCompass from "@/components/rooms/VastuCompass";
import WallPreview from "@/components/rooms/WallPreview";
import FAQSection from "@/components/seo/FAQSection";
import { fetchProductsBySlugs, getLowestPrice } from "@/lib/rooms";
import { COMMON_ROOM_FAQS, getRoom, isPreviewable } from "@/lib/rooms-content";
import { generateFaqSchema } from "@/lib/schema/faq";
import { buildSiteUrl, toAbsoluteImageUrl } from "@/lib/site";

export const runtime = "edge";
export const revalidate = 300;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const room = getRoom((await params).slug);
  if (!room) return { title: "Room not found | Artace Studio", robots: { index: false } };

  const path = `/rooms/${room.slug}`;
  return {
    title: room.metaTitle,
    description: room.metaDescription,
    alternates: { canonical: path },
    openGraph: {
      title: room.metaTitle,
      description: room.metaDescription,
      url: path,
      type: "website",
      images: [
        {
          url: buildSiteUrl(room.image.src),
          width: room.image.width,
          height: room.image.height,
          alt: room.image.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: room.metaTitle,
      description: room.metaDescription,
      images: [buildSiteUrl(room.image.src)],
    },
  };
}

export default async function RoomPage({ params }: PageProps) {
  const room = getRoom((await params).slug);
  if (!room) notFound();

  const products = await fetchProductsBySlugs(room.productSlugs);
  const fromPrice = getLowestPrice(products);
  const photoProduct = products.find((product) => product.slug === room.photoProductSlug);
  const previewProducts = products.filter((product) => isPreviewable(product.slug));
  const faqs = [...room.faqs, ...COMMON_ROOM_FAQS];
  const roomName = room.name.toLowerCase();
  const pageUrl = buildSiteUrl(`/rooms/${room.slug}`);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: room.h1,
        description: room.metaDescription,
        isPartOf: { "@id": `${buildSiteUrl("/")}#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Shop by Room", item: buildSiteUrl("/rooms") },
          { "@type": "ListItem", position: 3, name: room.h1, item: pageUrl },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${pageUrl}#itemlist`,
        numberOfItems: products.length,
        itemListElement: products.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: buildSiteUrl(`/shop/${product.slug}`),
          name: product.name,
          image: toAbsoluteImageUrl(product.image),
        })),
      },
      generateFaqSchema(faqs),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-[#fcfaf7] text-[#1f1f1f]">
        <RoomSwitcher currentHref={`/rooms/${room.slug}`} />

        <section className="mx-auto grid max-w-[1440px] gap-7 px-4 pb-12 pt-4 md:px-12 md:pb-20 md:pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
          <div className="relative lg:order-2">
            <div className="relative aspect-[3/2] sm:aspect-[5/4] overflow-hidden rounded-[20px] bg-[#ebe6dd] lg:aspect-auto lg:h-[min(640px,calc(100vh-210px))] lg:min-h-[460px] lg:rounded-[28px]">
              <Image
                src={room.image.src}
                alt={room.image.alt}
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 58vw"
                className="rooms-settle object-cover"
              />
            </div>
            {photoProduct && (
              <Link
                href={`/shop/${photoProduct.slug}`}
                className="rooms-rise group absolute bottom-3 left-3 flex max-w-[calc(100%-24px)] items-center gap-3 rounded-[14px] bg-white p-2 pr-4 shadow-[0_12px_32px_rgba(0,0,0,0.2)] md:bottom-6 md:left-6 md:max-w-[340px]"
                style={{ animationDelay: "450ms" }}
              >
                <Image
                  src={photoProduct.image}
                  alt=""
                  width={56}
                  height={56}
                  className="h-14 w-14 shrink-0 rounded-[9px] object-cover"
                />
                <span className="min-w-0 text-[14px] leading-snug">
                  <span className="block truncate font-semibold">{photoProduct.name}</span>
                  <span className="block text-[#5b5b5b]">
                    In this photo{photoProduct.price !== null && <>, <Price amount={photoProduct.price} /></>}
                  </span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:rotate-45" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="px-2 md:px-0">
            <div className="rooms-rise font-display text-[18px] text-[#9a4a22] md:text-[21px]">{room.tagline}</div>
            <h1
              className="rooms-rise mt-2 font-display text-[36px] leading-[1.06] md:text-[56px]"
              style={{ animationDelay: "70ms" }}
            >
              {room.h1}
            </h1>
            <p
              className="rooms-rise mt-4 max-w-[52ch] text-[16px] leading-[1.7] text-[#5b5b5b] md:mt-6 md:text-[18px]"
              style={{ animationDelay: "140ms" }}
            >
              {room.intro}
            </p>
            <div className="rooms-rise mt-6 flex flex-col gap-3 sm:flex-row md:mt-8" style={{ animationDelay: "210ms" }}>
              <a
                href="#paintings"
                className="app-press group inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[12px] bg-[#1f1f1f] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#3a332c]"
              >
                Shop {products.length > 0 ? `${products.length} paintings` : "paintings"}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </a>
              {previewProducts.length > 0 && (
                <a
                  href="#wall-preview"
                  className="app-press inline-flex min-h-[54px] items-center justify-center rounded-[12px] border border-[#1f1f1f]/30 px-7 text-[16px] font-semibold transition-colors hover:border-[#1f1f1f]"
                >
                  Try one on a wall
                </a>
              )}
            </div>
            {fromPrice !== null && (
              <p className="rooms-rise mt-5 text-[15px] text-[#5b5b5b]" style={{ animationDelay: "280ms" }}>
                From <span className="font-semibold text-[#1f1f1f]"><Price amount={fromPrice} /></span>, with free
                shipping across India
              </p>
            )}
          </div>
        </section>

        <PromiseStrip />

        <section id="paintings" className="scroll-mt-32 py-14 md:py-24">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <h2 className="mb-6 font-display text-[32px] leading-[1.1] md:mb-8 md:text-[48px]">
              Picked for your {roomName}
            </h2>
            <RoomCollection roomName={room.name} products={products} />
          </div>
        </section>

        {previewProducts.length > 0 && (
          <WallPreview
            title="See the size before you buy"
            intro="Set your furniture width and wall colour. Everything is drawn to scale, so you can judge the size properly."
            products={previewProducts}
            furniture={[room.furniture]}
          />
        )}

        <section className="py-16 md:py-24">
          <div className="mx-auto grid max-w-[1440px] gap-8 px-6 md:px-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
            <h2 className="font-display text-[32px] leading-[1.1] md:text-[48px] lg:sticky lg:top-36 lg:self-start">
              {room.guideTitle}
            </h2>
            <div className="border-t border-black/15">
              {room.tips.map((tip) => (
                <Reveal key={tip.title} className="grid gap-2 border-b border-black/15 py-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8 md:py-8">
                  <h3 className="font-display text-[21px] leading-snug md:text-[25px]">{tip.title}</h3>
                  <p className="text-[16px] leading-[1.7] text-[#5b5b5b]">{tip.description}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <VastuCompass
          key={room.slug}
          title="Which wall, as per Vastu?"
          intro={`Tap a direction to see what tradition suggests. We've started with the one most often linked to a ${roomName === "office & cabin" ? "workplace" : roomName}.`}
          initialDirection={room.vastu.direction}
          roomNote={room.vastu.note}
        />

        <RoomReviews />

        <ShippingPartners />

        <FAQSection
          eyebrow="Good to know"
          title={`${room.h1}: your questions`}
          items={faqs}
          className="bg-[#f4f0e8] py-14 md:py-24"
        />

        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-[1440px] px-6 md:px-12">
            <h2 className="font-display text-[32px] leading-[1.1] md:text-[48px]">Doing up the next room?</h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3 md:gap-5">
              {room.related.map((slug) => {
                const related = getRoom(slug);
                if (!related) return null;
                return (
                  <li key={slug}>
                    <Link href={`/rooms/${slug}`} className="group block">
                      <span className="relative block aspect-[16/10] overflow-hidden rounded-[18px] bg-[#d6d2ca] sm:aspect-[4/5]">
                        <Image
                          src={related.image.src}
                          alt={related.image.alt}
                          fill
                          sizes="(max-width: 639px) 100vw, 33vw"
                          className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
                        />
                      </span>
                      <span className="mt-3 flex items-center justify-between gap-3 font-display text-[21px] md:text-[25px]">
                        {related.name}
                        <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <CustomCta
          title="Have something specific in mind?"
          text={`Tell us your idea, wall size and colours. An artist will paint it for your ${roomName}, and you'll see progress along the way.`}
          whatsappText={`Hi Artace Studio, I'd like a custom painting for my ${roomName}.`}
        />
      </main>
    </>
  );
}
