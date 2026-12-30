import type { Metadata } from "next";
import Link from "next/link";
import GalleryWalk from "@/components/exhibition/GalleryWalk";
import PressClipping from "@/components/exhibition/PressClipping";
import RoadToRajkot from "@/components/exhibition/RoadToRajkot";
import WallPlanner from "@/components/exhibition/WallPlanner";
import { CLIPPINGS, WALL_PAINTINGS } from "@/lib/exhibition/content";
import { fetchProductsBySlugs } from "@/lib/rooms";
import { buildSiteUrl } from "@/lib/site";

export const runtime = "edge";
export const revalidate = 300;

const TITLE = "Artace Studio Exhibitions | Trishakti Art Exhibition, Rajkot 2026";
const DESCRIPTION =
  "Walk up to our wall at the Trishakti art exhibition in Rajkot, April 2026. See the four handmade paintings we showed, read the press, and plan a wall of your own.";
const URL = buildSiteUrl("/exhibition");
const OG_IMAGE = buildSiteUrl("/exhibitions/og.webp");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Visitors at the Trishakti art exhibition in Rajkot, beside four Artace Studio paintings" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "@id": `${URL}#webpage`, url: URL, name: "Artace Studio exhibitions", description: DESCRIPTION, about: { "@id": `${URL}#rajkot-2026` } },
    {
      "@type": "ExhibitionEvent",
      "@id": `${URL}#rajkot-2026`,
      name: "Trishakti Art Exhibition, Rajkot",
      description: "Group exhibition of about 50 painters and photographers from across India, organised by Trishakti Art.",
      startDate: "2026-04-03",
      endDate: "2026-04-05",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      image: OG_IMAGE,
      location: { "@type": "Place", name: "Shyamaprasad Art Gallery", address: { "@type": "PostalAddress", streetAddress: "Race Course", addressLocality: "Rajkot", addressRegion: "Gujarat", addressCountry: "IN" } },
      organizer: { "@type": "Organization", name: "Trishakti Art" },
      workFeatured: WALL_PAINTINGS.map(({ name, slug, image }) => ({ "@type": "VisualArtwork", name, url: buildSiteUrl(`/shop/${slug}`), image: buildSiteUrl(image), creator: { "@type": "Person", name: "Vekkas M" } })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Exhibitions", item: URL },
      ],
    },
  ],
};

const h2 = "text-balance font-display text-[36px] leading-[1.07] md:text-[60px]";
const pad = "px-4 py-16 sm:px-6 md:px-12 md:py-28";

const DETAILS = [
  ["Where", "Shyamaprasad Art Gallery, Race Course, Rajkot"],
  ["When", "3 to 5 April 2026"],
  ["Who", "About 50 painters and photographers"],
  ["Organised by", "Trishakti Art"],
];

export default async function ExhibitionPage() {
  const products = await fetchProductsBySlugs(WALL_PAINTINGS.map(({ slug }) => slug)).catch(() => []);
  const prices = Object.fromEntries(products.map(({ slug, price, hasOptions }) => [slug, { price, from: hasOptions }]));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-white text-[#17161a]">
        <GalleryWalk prices={prices} />

        <section className={`overflow-hidden bg-[#c2182b] text-white ${pad}`}>
          <div className="mx-auto grid max-w-[1280px] gap-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-24">
            <div>
              <h2 className={h2}>Eight cities, one gallery. Ours is the furthest away.</h2>
              <p className="mt-6 max-w-[540px] text-[18px] leading-[1.65] md:text-[19px]">
                Bhavena News named the cities the artists came from. Seven are in Gujarat. The eighth is Pune, our home, about 530 km away as the crow flies.
              </p>
              <dl className="mt-10 max-w-[560px] border-t border-white/40">
                {DETAILS.map(([term, detail]) => (
                  <div key={term} className="grid gap-x-6 border-b border-white/40 py-4 sm:grid-cols-[140px_1fr]">
                    <dt className="text-[16px]">{term}</dt>
                    <dd className="text-[18px] font-semibold">{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mx-auto w-full max-w-[520px]"><RoadToRajkot /></div>
          </div>
        </section>

        <section className={`overflow-hidden bg-[#dcdbd8] ${pad}`}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[820px]`}>Two papers covered it. Both printed one of ours.</h2>
            <p className="mt-5 max-w-[560px] text-[18px] leading-[1.65]">The reports are in Gujarati, so we&apos;ve summed them up in English below.</p>
            <div className="mt-12 grid items-start gap-16 md:mt-16 lg:grid-cols-[1.18fr_1fr] lg:gap-20">
              <PressClipping clipping={CLIPPINGS[0]} tilt={-1.4} />
              <PressClipping clipping={CLIPPINGS[1]} tilt={1.2} />
            </div>
          </div>
        </section>

        <section id="plan" className={`scroll-mt-[95px] md:scroll-mt-[139px] ${pad}`}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[760px]`}>Got a wall? We&apos;ll bring the exhibition</h2>
            <p className="mt-5 max-w-[600px] text-[18px] leading-[1.65] text-[#4b4952]">We work with galleries, hotels, offices and hosts. Drag the slider to see how many paintings yours could hold.</p>
            <div className="mt-10 md:mt-14"><WallPlanner /></div>
          </div>
        </section>

        <section className={`bg-[#17161a] text-white ${pad}`}>
          <div className="mx-auto flex max-w-[1280px] flex-col gap-9 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <div>
              <h2 className={`${h2} max-w-[720px]`}>Can&apos;t wait for the next one?</h2>
              <p className="mt-5 max-w-[560px] text-[18px] leading-[1.65] text-white/85">We&apos;ll post new dates on this page. Until then, come and see paintings at our studio in Pune. You can stand as close as you like.</p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link href="/contact-us#visit" className="app-press inline-flex min-h-[56px] items-center justify-center bg-white px-7 text-[16px] font-semibold text-[#17161a] transition-colors hover:bg-[#e6e4e0]">Plan a visit</Link>
              <Link href="/shop" className="app-press inline-flex min-h-[56px] items-center justify-center border border-white/60 px-7 text-[16px] font-semibold transition-colors hover:bg-white/10">Shop paintings</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
